"""Automatic checks that do not depend on the model's own opinion."""

import re

from backend.core.models import Term
from backend.core.text import has_japanese, normalize
from backend.services.glossary_service import term_is_used

GLOSSARY_WARNING = "No usa el glosario"

MONTHS = (
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre"
).split()
KANJI_DIGITS = {kanji: str(i) for i, kanji in enumerate("一二三四五六七八九十", start=1)}

INCLUSIVE = re.compile(
    r"o más|o menos|o superior|o inferior|igual|como m[íi]nimo|como máximo|"
    r"al menos|mínim|máxim|a partir de|hasta|desde|alcan"
)
LIMITS = [
    (re.compile(r"\d[^\s、。]{0,6}以上"), re.compile(r"super[ae]|más de|superior(?:es)? a|exced")),
    (re.compile(r"\d[^\s、。]{0,6}以下"), re.compile(r"menos de|inferior(?:es)? a|por debajo")),
    (re.compile(r"\d日まで"), re.compile(r"antes del \d")),
]


def numbers(text: str) -> set[str]:
    """Numbers without separators: 1,000 / 1.000 / 1000 are the same number."""
    found = re.findall(r"\d+(?:[.,]\d+)*", normalize(text))
    return {re.sub(r"[.,]", "", number) for number in found}


def is_glossary_warning(warning: str) -> bool:
    return warning.startswith(GLOSSARY_WARNING)


def check_translation(source: str, translation: str, terms: list[Term]) -> list[str]:
    if not translation.strip():
        return ["Traducción vacía"]

    warnings = []
    if has_japanese(translation):
        warnings.append("Queda texto en japonés")

    lower = translation.lower()
    named_months = {
        m
        for m in re.findall(r"(\d+)月", source)
        if 1 <= int(m) <= 12 and MONTHS[int(m) - 1] in lower
    }
    missing = numbers(source) - numbers(translation) - named_months
    if missing:
        warnings.append(f"Faltan números del original: {', '.join(sorted(missing))}")

    in_kanji = {digit for kanji, digit in KANJI_DIGITS.items() if kanji in source}
    extra = numbers(translation) - numbers(source) - in_kanji
    if extra:
        warnings.append(f"Números que no están en el original: {', '.join(sorted(extra))}")

    for japanese, exclusive in LIMITS:
        limit = japanese.search(source)
        if limit and exclusive.search(lower) and not INCLUSIVE.search(lower):
            warnings.append(f"Límite mal traducido: {limit.group()} incluye la propia cifra")

    for term in terms:
        if not term_is_used(term, translation):
            warnings.append(f"{GLOSSARY_WARNING}: {term.ja} → {term.es}")
    return warnings
