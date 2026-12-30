"""Automatic checks that do not depend on the model's own opinion."""

import re

from backend.core.models import Term
from backend.core.quantities import (
    AT_LEAST,
    AT_MOST,
    LESS,
    MORE,
    japanese_quantities,
    spanish_quantities,
)
from backend.core.text import has_japanese, normalize
from backend.services.glossary_service import term_is_used

GLOSSARY_WARNING = "No usa el glosario"

MONTHS = (
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre"
).split()
KANJI_DIGITS = {kanji: str(i) for i, kanji in enumerate("一二三四五六七八九十", start=1)}

# Small figures can be written in words, but not in a measure: "5 mm" is never "cinco mm".
# 1日 and 1分間 are usually "al día" and "por minuto"
WORDS = {
    "1": re.compile(r"\b(?:un|una|uno|al|a la|por|cada)\b"),
    "2": re.compile(r"\b(?:dos|ambos|ambas)\b"),
    **{
        str(number): re.compile(rf"\b{word}\b")
        for number, word in enumerate("tres cuatro cinco seis siete ocho nueve diez".split(), 3)
    },
}
COUNTED = {"h", "min", "s", "días", "semanas", "meses", "años"}

# 15日まで includes the 15th
DEADLINE = re.compile(r"\d日まで")
BEFORE_DEADLINE = re.compile(r"antes del \d")
INCLUDES_DEADLINE = re.compile(r"a más tardar|hasta|como máximo|inclu")

NOTATION = ". Los decimales llevan coma y los millares, punto"
WRONG_LIMIT = {
    AT_LEAST: "Límite mal traducido: {} significa esa cifra o más",
    AT_MOST: "Límite mal traducido: {} significa esa cifra o menos",
    LESS: "Límite mal traducido: {} significa menos de esa cifra",
    MORE: "Límite mal traducido: {} significa más de esa cifra",
}


def is_glossary_warning(warning: str) -> bool:
    return warning.startswith(GLOSSARY_WARNING)


def check_quantities(source: str, translation: str) -> list[str]:
    """Compare every figure with its unit and its limit, not only its digits."""
    originals = japanese_quantities(source)
    translated = spanish_quantities(translation, originals)
    warnings = []

    missing = [q for q in originals if not any(q.same_figure(t) for t in translated)]
    extra = [t for t in translated if not any(t.same_figure(q) for q in originals)]

    # 1.500 (one and a half) copied as it is: the figure seems right, but it is read as 1500
    copied = {q.figure for q in missing} & {t.figure for t in extra}
    if copied:
        warnings.append(f"Cifra que se lee de otra forma en español: {_join(copied)}" + NOTATION)

    lower = translation.lower()
    named_months = {
        m
        for m in re.findall(r"(\d+)月", normalize(source))
        if 1 <= int(m) <= 12 and MONTHS[int(m) - 1] in lower
    }
    in_words = {
        q.figure
        for q in missing
        if q.figure in WORDS and (q.units or COUNTED) <= COUNTED and WORDS[q.figure].search(lower)
    }
    if lost := {q.figure for q in missing} - copied - named_months - in_words:
        warnings.append(f"Faltan números del original: {_join(lost)}")

    in_kanji = {digit for kanji, digit in KANJI_DIGITS.items() if kanji in source}
    if invented := {t.figure for t in extra} - copied - in_kanji:
        warnings.append(f"Números que no están en el original: {_join(invented)}")

    for original in originals:
        same = [t for t in translated if original.same_figure(t)]

        # A unit that is missing or not recognised is not a mistake: "10 y 20 mm"
        units = [t.units for t in same if t.units]
        all_known = units and len(units) == len(same)
        if original.units and all_known and not any(original.units & found for found in units):
            warnings.append(
                f"Unidad distinta de la original: {same[0].text} en lugar de {original.text}"
            )

        limits = {t.limit for t in same if t.limit}
        if original.limit and limits and original.limit not in limits:
            limit = original.text + original.limit
            warnings.append(WRONG_LIMIT[original.limit].format(limit))

    return list(dict.fromkeys(warnings))


def _join(figures: set[str]) -> str:
    return ", ".join(sorted(figures))


def check_translation(source: str, translation: str, terms: list[Term]) -> list[str]:
    if not translation.strip():
        return ["Traducción vacía"]

    warnings = []
    if has_japanese(translation):
        warnings.append("Queda texto en japonés")

    warnings += check_quantities(source, translation)

    lower = translation.lower()
    deadline = DEADLINE.search(normalize(source))
    if deadline and BEFORE_DEADLINE.search(lower) and not INCLUDES_DEADLINE.search(lower):
        warnings.append(f"Límite mal traducido: {deadline.group()} incluye la propia cifra")

    for term in terms:
        if not term_is_used(term, translation):
            warnings.append(f"{GLOSSARY_WARNING}: {term.ja} → {term.es}")
    return warnings
