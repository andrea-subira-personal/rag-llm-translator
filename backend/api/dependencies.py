"""Services and documents that the routes receive through Depends."""

from copy import copy
from secrets import compare_digest
from typing import Annotated

from fastapi import Depends, Header, HTTPException, Request

from backend.core import config
from backend.core.models import Document
from backend.repositories.document_repository import DocumentRepository
from backend.services.processing_service import ProcessingService
from backend.services.upload_service import UploadService


def require_bff(x_internal_key: Annotated[str, Header(include_in_schema=False)] = "") -> None:
    if not compare_digest(x_internal_key.encode(), config.INTERNAL_API_KEY.encode()):
        raise HTTPException(401, "Esta API solo acepta peticiones del BFF.")


def get_repository(request: Request) -> DocumentRepository:
    return request.app.state.repository


def get_uploads(request: Request) -> UploadService:
    return request.app.state.uploads


def get_processing(request: Request) -> ProcessingService:
    return request.app.state.processing


Repository = Annotated[DocumentRepository, Depends(get_repository)]
Uploads = Annotated[UploadService, Depends(get_uploads)]
Processing = Annotated[ProcessingService, Depends(get_processing)]


def get_document(document_id: str, repository: Repository) -> Document:
    return repository.get(document_id)


def get_snapshot(document: Annotated[Document, Depends(get_document)]) -> Document:
    """A copy whose status cannot change while the answer is being prepared."""
    return copy(document)


def get_finished_document(document: Annotated[Document, Depends(get_snapshot)]) -> Document:
    if document.status != "done":
        raise HTTPException(409, "El texto todavía no está traducido.")
    return document


StoredDocument = Annotated[Document, Depends(get_document)]
DocumentSnapshot = Annotated[Document, Depends(get_snapshot)]
TranslatedDocument = Annotated[Document, Depends(get_finished_document)]
