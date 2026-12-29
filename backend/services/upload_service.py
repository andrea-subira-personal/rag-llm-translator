"""Validate an uploaded file and store it."""

import shutil
from datetime import UTC, datetime
from pathlib import Path
from typing import BinaryIO
from uuid import uuid4

from backend.core import config
from backend.core.models import Document
from backend.repositories.document_repository import DocumentRepository
from backend.services.parsing_service import LOADERS


class UnsupportedFormat(Exception):
    pass


class FileTooLarge(Exception):
    pass


class UploadService:
    def __init__(self, repository: DocumentRepository) -> None:
        self.repository = repository

    def store(self, filename: str, size: int, content: BinaryIO, review_terms: bool) -> Document:
        name = Path(filename).name
        suffix = Path(name).suffix.lower()
        if suffix not in LOADERS:
            raise UnsupportedFormat(f"Formato no admitido. Usa {', '.join(LOADERS)}.")
        if size > config.MAX_UPLOAD_MB * 1024 * 1024:
            raise FileTooLarge(f"El archivo supera los {config.MAX_UPLOAD_MB} MB.")

        document = Document(uuid4().hex, name, datetime.now(UTC).isoformat())
        document.review_terms = review_terms
        path = self.repository.folder(document.id) / f"original{suffix}"
        path.parent.mkdir(parents=True)
        with path.open("wb") as target:
            shutil.copyfileobj(content, target)
        self.repository.add(document)
        return document
