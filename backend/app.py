"""Build the internal API. The browser never calls it: only the BFF does."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from backend.api.documents import router
from backend.core import config
from backend.repositories.document_repository import DocumentNotFound, DocumentRepository
from backend.services.consistency_service import ConsistencyService
from backend.services.llm_service import LLMService
from backend.services.processing_service import ProcessingService
from backend.services.translation_service import TranslationService
from backend.services.upload_service import UploadService
from backend.services.vocabulary_service import VocabularyService


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not config.INTERNAL_API_KEY:
        raise RuntimeError("INTERNAL_API_KEY is missing. Run: npm run setup")

    llm = LLMService()
    vocabulary = VocabularyService(llm)
    repository = DocumentRepository(config.DOCUMENTS_DIR)
    processing = ProcessingService(
        repository, vocabulary, TranslationService(llm), ConsistencyService(llm, vocabulary)
    )

    app.state.repository = repository
    app.state.uploads = UploadService(repository)
    app.state.processing = processing
    processing.resume_pending()
    yield
    processing.stop()


app = FastAPI(title="AS-TRA", lifespan=lifespan)
# Refuse other host names, so that a web page cannot reach it through a DNS trick
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])
app.include_router(router)


@app.exception_handler(DocumentNotFound)
def document_not_found(request: Request, error: DocumentNotFound) -> JSONResponse:
    return JSONResponse({"detail": "Este texto no existe o se ha borrado."}, status_code=404)
