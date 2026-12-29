"""What the API receives and returns. The TypeScript types are generated from here."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

from backend.core.models import Document, Stage, Status, Translation, VocabularyEntry


class DocumentBase(BaseModel):
    # The answers always include the fields with a default value, so they are never optional
    model_config = ConfigDict(
        from_attributes=True, json_schema_serialization_defaults_required=True
    )

    id: str
    filename: str
    created_at: str
    stage: Stage
    done: int
    total: int
    error: str


class DocumentSummary(DocumentBase):
    """The contents are replaced by their totals: it is requested every second."""

    status: Status
    can_resume: bool
    words: int
    segments: int
    flagged: int

    @classmethod
    def of(cls, document: Document) -> "DocumentSummary":
        translations = document.translations or []
        return cls(
            **{name: getattr(document, name) for name in DocumentBase.model_fields},
            status=document.status,
            can_resume=document.can_resume,
            words=len(document.glossary or []),
            segments=len(translations),
            flagged=sum(bool(t.warnings) for t in translations),
        )


class UnfinishedDocument(DocumentSummary):
    status: Literal["queued", "running", "error"]


class ReviewDocument(DocumentBase):
    status: Literal["review"]
    glossary: list[VocabularyEntry]


class FinishedDocument(DocumentBase):
    status: Literal["done"]
    glossary: list[VocabularyEntry]
    translations: list[Translation]


DocumentDetail = Annotated[
    UnfinishedDocument | ReviewDocument | FinishedDocument, Field(discriminator="status")
]


class TermReview(BaseModel):
    terms: dict[str, str]  # fixed terms and their translation
    start: bool  # False: only save, to go on later
