"""Data shared by the services."""

from dataclasses import dataclass, field
from typing import Literal

Status = Literal["queued", "running", "review", "done", "error"]
Stage = Literal["", "preparing", "glossary", "translation", "quality"]


@dataclass
class Segment:
    text: str
    location: str  # where to find it in the original, e.g. "p. 3" or "Hoja1, fila 4"


@dataclass
class Term:
    ja: str
    es: str
    note: str = ""
    # how it appears in the text, if it is not as in `ja`: 取り外す (desmontar) as 取り外し
    forms: list[str] = field(default_factory=list)


@dataclass
class GrammarRule:
    pattern: str
    name: str
    guidance: str


@dataclass
class Resources:
    """Material the translation can consult."""

    glossary: list[Term] = field(default_factory=list)
    grammar: list[GrammarRule] = field(default_factory=list)
    memory: list[dict[str, str]] = field(default_factory=list)
    document_terms: list[Term] = field(default_factory=list)  # fixed by the user for this text
    other_words: list[str] = field(default_factory=list)  # rest of the words, as in the text


@dataclass
class Translation:
    segment: Segment
    text: str
    notes: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    origin: Literal["modelo", "memoria", "sin traducir"] = "modelo"


@dataclass
class VocabularyEntry:
    term: str
    reading: str
    meaning: str
    count: int
    locations: list[str]
    is_noun: bool = False
    origin: Literal["modelo", "general", "usuario"] = "modelo"  # who gave the meaning
    fixed: bool = False  # the user requires this translation in the whole document
    verb_forms: list[str] = field(default_factory=list)  # as in the text; empty: not a verb

    @property
    def can_be_fixed(self) -> bool:
        return self.is_noun or bool(self.verb_forms)


@dataclass
class Variant:
    """One way of translating a term, and the segments where it was found."""

    text: str
    segments: list[int]


@dataclass
class TermUsage:
    term: str
    variants: list[Variant]


@dataclass
class Consistency:
    analysed: int  # number of terms examined
    terms: list[TermUsage]  # only those with more than one variant


@dataclass
class Document:
    """An uploaded text with everything generated from it."""

    id: str
    filename: str
    created_at: str
    status: Status = "queued"
    stage: Stage = ""
    done: int = 0
    total: int = 0
    error: str = ""
    can_resume: bool = True  # False: the file itself is not valid
    glossary: list[VocabularyEntry] | None = None  # None: not finished yet
    translations: list[Translation] | None = None  # grows while the document is translated
    consistency: Consistency | None = None  # None: not analysed
    review_terms: bool = False  # stop after the glossary until the user has reviewed it
    known_meanings: dict[str, str] = field(default_factory=dict)  # unfinished glossary
