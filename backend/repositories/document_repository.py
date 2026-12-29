"""Store each document in its own folder: data/documents/<id>/."""

import json
import shutil
import time
from dataclasses import asdict
from pathlib import Path
from threading import RLock

from backend.core.models import (
    Consistency,
    Document,
    Segment,
    TermUsage,
    Translation,
    Variant,
    VocabularyEntry,
)


class DocumentNotFound(Exception):
    pass


def from_dict(data: dict) -> Document:
    document = Document(**data)
    if document.glossary is not None:
        document.glossary = [VocabularyEntry(**entry) for entry in document.glossary]
    if document.translations is not None:
        document.translations = [
            Translation(**{**t, "segment": Segment(**t["segment"])}) for t in document.translations
        ]
    if document.consistency is not None:
        document.consistency = Consistency(
            document.consistency["analysed"],
            [
                TermUsage(usage["term"], [Variant(**v) for v in usage["variants"]])
                for usage in document.consistency["terms"]
            ],
        )
    return document


class DocumentRepository:
    def __init__(self, root: Path) -> None:
        self.root = root
        self.lock = RLock()
        self.documents: dict[str, Document] = {}
        for path in root.glob("*/document.json"):
            document = from_dict(json.loads(path.read_text(encoding="utf-8")))
            self.documents[document.id] = document

    def folder(self, document_id: str) -> Path:
        return self.root / document_id

    def list(self) -> list[Document]:
        with self.lock:
            return sorted(self.documents.values(), key=lambda d: d.created_at, reverse=True)

    def get(self, document_id: str) -> Document:
        with self.lock:
            if document_id not in self.documents:
                raise DocumentNotFound(document_id)
            return self.documents[document_id]

    def add(self, document: Document) -> None:
        with self.lock:
            self.documents[document.id] = document
            self.save(document)

    def save(self, document: Document) -> None:
        with self.lock:
            self.get(document.id)  # a deleted document must not be written again
            path = self.folder(document.id) / "document.json"
            temporary = path.with_suffix(".tmp")
            temporary.write_text(json.dumps(asdict(document), ensure_ascii=False), encoding="utf-8")
            for attempt in range(5):
                try:
                    temporary.replace(path)
                    break
                except PermissionError:  # Windows: an antivirus or indexer is reading it
                    if attempt == 4:
                        raise
                    time.sleep(0.1)

    def delete(self, document_id: str) -> None:
        with self.lock:
            self.get(document_id)
            self.remove_folder(document_id)
            del self.documents[document_id]

    def remove_folder(self, document_id: str) -> None:
        if self.folder(document_id).exists():
            shutil.rmtree(self.folder(document_id))
