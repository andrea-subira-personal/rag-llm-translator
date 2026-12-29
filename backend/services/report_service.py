"""Quality report of a translated document: where to start reviewing.

It is calculated from the saved document, without the language model.
"""

from dataclasses import dataclass
from statistics import median
from typing import Literal

from backend.core.models import Consistency, Document, Term, Translation
from backend.services.glossary_service import find_terms, term_is_used
from backend.services.quality_service import is_glossary_warning
from backend.services.term_review_service import fixed_terms

MIN_LENGTH = 20  # shorter segments have very variable proportions
MIN_SEGMENTS = 10
LEVELS = ("high", "medium", "low")


@dataclass
class TermResult:
    term: str
    meaning: str
    origin: Literal["texto", "general"]
    found: int
    respected: int
    failed: list[int]


@dataclass
class SegmentToReview:
    index: int
    level: Literal["high", "medium", "low"]
    reasons: list[str]


@dataclass
class QualityReport:
    segments: int
    terms: list[TermResult]
    to_review: list[SegmentToReview]
    consistency: Consistency | None  # None: not analysed


def check_terms(document: Document, general: list[Term]) -> list[TermResult]:
    of_document, other_words = fixed_terms(document)
    fixed = {term.ja for term in of_document}
    results: dict[str, TermResult] = {}

    for index, translation in enumerate(document.translations or []):
        for term in find_terms(translation.segment.text, general, of_document, other_words):
            origin = "texto" if term.ja in fixed else "general"
            result = results.setdefault(
                term.ja, TermResult(term.ja, term.es, origin, found=0, respected=0, failed=[])
            )
            result.found += 1
            if term_is_used(term, translation.text):
                result.respected += 1
            else:
                result.failed.append(index)
    return sorted(results.values(), key=lambda r: (-len(r.failed), -r.found))


def find_short(translations: list[Translation]) -> set[int]:
    """Translations much shorter than usual in this document: something may be missing."""
    ratios = {
        i: len(t.text) / len(t.segment.text)
        for i, t in enumerate(translations)
        if len(t.segment.text) >= MIN_LENGTH and t.origin == "modelo"
    }
    if len(ratios) < MIN_SEGMENTS:
        return set()
    usual = median(ratios.values())
    return {i for i, ratio in ratios.items() if ratio < usual / 2}


def segments_to_review(translations: list[Translation]) -> list[SegmentToReview]:
    short = find_short(translations)
    found = []
    for index, t in enumerate(translations):
        reasons = list(t.warnings)
        if index in short:
            reasons.append("Mucho más corta de lo habitual: puede faltar contenido")
        if any(not is_glossary_warning(reason) for reason in reasons):
            level = "high"
        elif reasons:
            level = "medium"
        elif t.notes:
            level = "low"
        else:
            continue
        found.append(SegmentToReview(index, level, reasons + t.notes))
    return sorted(found, key=lambda s: (LEVELS.index(s.level), s.index))


def build_report(document: Document, general: list[Term]) -> QualityReport:
    translations = document.translations or []
    return QualityReport(
        len(translations),
        check_terms(document, general),
        segments_to_review(translations),
        document.consistency,
    )
