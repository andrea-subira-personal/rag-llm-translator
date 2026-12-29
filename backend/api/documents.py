"""Internal HTTP routes, called by the BFF. They only translate between HTTP and the services."""

from pathlib import Path
from typing import Annotated
from urllib.parse import quote

from fastapi import APIRouter, Depends, Form, HTTPException, Response, UploadFile
from fastapi.responses import HTMLResponse

from backend.api.dependencies import (
    DocumentSnapshot,
    Processing,
    Repository,
    StoredDocument,
    TranslatedDocument,
    Uploads,
    require_bff,
)
from backend.api.schemas import (
    DocumentDetail,
    DocumentSummary,
    FinishedDocument,
    ReviewDocument,
    TermReview,
    UnfinishedDocument,
)
from backend.core import config
from backend.services import export_service
from backend.services.glossary_service import load_glossary
from backend.services.report_service import QualityReport, build_report
from backend.services.term_review_service import InvalidTerm, fix_terms
from backend.services.upload_service import FileTooLarge, UnsupportedFormat

router = APIRouter(prefix="/documents", tags=["documents"], dependencies=[Depends(require_bff)])

DOWNLOADS = {
    "word": (
        export_service.to_word,
        "_es.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ),
    "review": (
        export_service.to_review,
        "_revision.xlsx",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ),
}


@router.get("")
def list_documents(repository: Repository) -> list[DocumentSummary]:
    return [DocumentSummary.of(document) for document in repository.list()]


@router.post("", status_code=202)
def upload_document(
    file: UploadFile,
    uploads: Uploads,
    processing: Processing,
    review_terms: Annotated[bool, Form()] = True,
) -> DocumentSummary:
    try:
        document = uploads.store(file.filename or "", file.size or 0, file.file, review_terms)
    except UnsupportedFormat as error:
        raise HTTPException(415, str(error)) from error
    except FileTooLarge as error:
        raise HTTPException(413, str(error)) from error
    processing.enqueue(document)
    return DocumentSummary.of(document)


@router.get("/{document_id}")
def read_document(document: DocumentSnapshot) -> DocumentDetail:
    match document.status:
        case "done":
            return FinishedDocument.model_validate(document)
        case "review":
            return ReviewDocument.model_validate(document)
        case _:
            return UnfinishedDocument.of(document)


@router.put("/{document_id}/terms")
def review_terms(
    document: StoredDocument, review: TermReview, repository: Repository, processing: Processing
) -> DocumentSummary:
    if document.status != "review":
        raise HTTPException(409, "Los términos de este texto ya no se pueden cambiar.")
    try:
        fix_terms(document, review.terms)
    except InvalidTerm as error:
        raise HTTPException(422, str(error)) from error
    if review.start:
        document.review_terms = False
        processing.resume(document)
    else:
        repository.save(document)
    return DocumentSummary.of(document)


@router.post("/{document_id}/resume", status_code=202)
def resume_document(document: StoredDocument, processing: Processing) -> DocumentSummary:
    not_analysed = document.status == "done" and document.consistency is None
    interrupted = document.status == "error" and document.can_resume
    if not interrupted and not not_analysed:
        raise HTTPException(409, "Este texto no tiene nada pendiente.")
    processing.resume(document)
    return DocumentSummary.of(document)


@router.delete("/{document_id}", status_code=204)
def delete_document(document_id: str, repository: Repository) -> None:
    try:
        repository.delete(document_id)
    except PermissionError as error:  # Windows locks a file while it is being read
        raise HTTPException(409, "El archivo está en uso. Inténtalo en unos segundos.") from error


@router.get("/{document_id}/report")
def quality_report(document: TranslatedDocument) -> QualityReport:
    return build_report(document, load_glossary(config.GLOSSARY_PATH))


@router.get("/{document_id}/files/{kind}", response_class=Response)
def download(document: TranslatedDocument, kind: str) -> Response:
    if kind not in DOWNLOADS:
        raise HTTPException(404, "Ese archivo no existe.")
    export, ending, media_type = DOWNLOADS[kind]
    name = quote(Path(document.filename).stem + ending)
    return Response(
        export(document.translations),
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{name}"},
    )


@router.get("/{document_id}/print", response_class=HTMLResponse)
def print_document(document: TranslatedDocument) -> str:
    return export_service.to_print_page(document)
