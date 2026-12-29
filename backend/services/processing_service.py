"""Process uploaded documents in the background: read, glossary, translation and quality.

A single worker handles them in order, because the GPU cannot run two at once.
"""

import logging
from concurrent.futures import ThreadPoolExecutor

from backend.core import config
from backend.core.models import Document, Resources, Stage
from backend.repositories.document_repository import DocumentNotFound, DocumentRepository
from backend.services.consistency_service import ConsistencyService
from backend.services.embedding_service import EmbeddingService
from backend.services.glossary_service import load_glossary, load_grammar
from backend.services.parsing_service import InvalidDocument, load_segments
from backend.services.term_review_service import fixed_terms
from backend.services.translation_service import TranslationService
from backend.services.vocabulary_service import VocabularyService

logger = logging.getLogger(__name__)


class ProcessingService:
    def __init__(
        self,
        repository: DocumentRepository,
        vocabulary: VocabularyService,
        translation: TranslationService,
        consistency: ConsistencyService,
    ) -> None:
        self.repository = repository
        self.vocabulary = vocabulary
        self.translation = translation
        self.consistency = consistency
        self.worker = ThreadPoolExecutor(max_workers=1)

    def enqueue(self, document: Document) -> None:
        self.worker.submit(self.process, document.id)

    def resume(self, document: Document) -> None:
        """Queue a document again. It continues from the last saved segment."""
        document.status, document.error, document.done, document.total = "queued", "", 0, 0
        self.repository.save(document)
        self.enqueue(document)

    def resume_pending(self) -> None:
        """Continue the documents that were unfinished when the server stopped."""
        for document in reversed(self.repository.list()):
            if document.status in ("queued", "running"):
                self.resume(document)

    def stop(self) -> None:
        self.worker.shutdown(wait=False, cancel_futures=True)

    def process(self, document_id: str) -> None:
        try:
            document = self.repository.get(document_id)
            document.status = "running"
            finished = self._run(document)
            document.status, document.stage = "done" if finished else "review", ""
            self.repository.save(document)
        except DocumentNotFound:
            # deleted meanwhile: remove anything written after the deletion
            self.repository.remove_folder(document_id)
        except InvalidDocument as error:
            self._fail(document_id, str(error), can_resume=False)
        except ConnectionError:
            self._fail(document_id, "No hay conexión con Ollama. ¿Está abierto?")
        except Exception:
            logger.exception("Document %s failed", document_id)
            self._fail(document_id, self._explain(document_id))

    def _run(self, document: Document) -> bool:
        """Return False if the document has to wait for the user to review its terms."""

        def start(stage: Stage) -> None:
            document.stage, document.done, document.total = stage, 0, 0
            self.repository.save(document)

        def on_progress(done: int, total: int) -> None:
            document.done, document.total = done, total
            self.repository.save(document)  # also stops here if it has been deleted

        start("preparing")
        folder = self.repository.folder(document.id)
        segments = load_segments(next(folder.glob("original.*")))
        general = load_glossary(config.GLOSSARY_PATH)
        finished = document.translations or []
        pending = len(finished) < len(segments)

        # The vectors are stored with the document, so deleting it removes them too.
        # Computed first because both models do not fit in the GPU at the same time.
        embeddings = EmbeddingService(folder / "embeddings.npz")
        if pending:
            embeddings.embed([s.text for s in segments])

        if document.glossary is None:
            start("glossary")
            document.glossary = self.vocabulary.build(
                segments, general, on_progress, document.known_meanings
            )
            document.known_meanings = {}
        if document.review_terms and pending:
            return False

        if pending:
            start("translation")
            document.translations = finished
            # No memory here: the pairs of one document never influence another
            terms, other_words = fixed_terms(document)
            resources = Resources(
                general,
                load_grammar(config.GRAMMAR_PATH),
                document_terms=terms,
                other_words=other_words,
            )
            self.translation.translate(
                segments, resources, embeddings, on_progress, results=finished
            )
        if document.consistency is None:
            start("quality")
            enforced = {t.ja for t in general} | {t.ja for t in fixed_terms(document)[0]}
            try:
                document.consistency = self.consistency.analyse(
                    document.translations or [], enforced, on_progress
                )
            except DocumentNotFound:
                raise
            except Exception:  # the translation is finished: do not hide it for this
                logger.exception("Consistency of %s not analysed", document.id)
        return True

    def _explain(self, document_id: str) -> str:
        document = self.repository.documents.get(document_id)
        if document and document.stage != "preparing":
            return "El proceso se ha interrumpido. Lo que ya estaba hecho se ha guardado."
        return "No se ha podido procesar el archivo. Puede estar dañado o protegido."

    def _fail(self, document_id: str, message: str, can_resume: bool = True) -> None:
        try:
            document = self.repository.get(document_id)
            document.status, document.error = "error", message
            document.can_resume = can_resume
            self.repository.save(document)
        except DocumentNotFound:
            self.repository.remove_folder(document_id)
