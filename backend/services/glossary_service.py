"""Exact-match resources: the glossary and the grammar reference."""

import csv
import re
import unicodedata
from collections.abc import Sequence
from pathlib import Path

from backend.core.models import GrammarRule, Term
from backend.core.spanish import is_form_of
from backend.core.text import normalize


def read_csv(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def load_glossary(path: Path) -> list[Term]:
    return [
        Term(normalize(row["ja"].strip()), row["es"].strip(), (row.get("note") or "").strip())
        for row in read_csv(path)
        if row["ja"].strip() and row["es"].strip()
    ]


def load_grammar(path: Path) -> list[GrammarRule]:
    return [GrammarRule(r["pattern"], r["name"], r["guidance"]) for r in read_csv(path)]


def find_terms(
    text: str,
    glossary: list[Term],
    document_terms: Sequence[Term] = (),
    other_words: Sequence[str] = (),
) -> list[Term]:
    """Terms present in the text. The longest wins: 主電源 hides 電源.

    Terms of the document replace the general ones. They must not match inside another
    word of its vocabulary: fixing 軸 (eje) says nothing about 軸受 (rodamiento).
    Verbs are searched in the forms they have in the document.
    """
    replaced = {term.ja for term in document_terms}
    candidates = [(t.ja, t, False) for t in glossary if t.ja not in replaced]
    candidates += [(form, t, True) for t in document_terms for form in t.forms or [t.ja]]
    candidates += [(word, None, True) for word in other_words]

    found = []
    general_text = document_text = text
    for word, term, of_document in sorted(candidates, key=lambda c: len(c[0]), reverse=True):
        if word not in (document_text if of_document else general_text):
            continue
        document_text = document_text.replace(word, "\0")
        if term:
            general_text = general_text.replace(word, "\0")
            if term not in found:  # a verb can appear in two forms
                found.append(term)
    return found


def find_grammar(text: str, rules: list[GrammarRule]) -> list[GrammarRule]:
    return [rule for rule in rules if re.search(rule.pattern, text)]


def simplify(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    return "".join(c for c in text if unicodedata.category(c) != "Mn")


def is_same_word(word: str, expected: str) -> bool:
    return word.startswith(expected[: max(3, len(expected) - 2)]) or is_form_of(word, expected)


def term_is_used(term: Term, translation: str) -> bool:
    """Check that the agreed translation appears, allowing plural, gender and verb forms.

    Alternatives are separated with "/" in the glossary.
    """
    words = re.findall(r"\w+", simplify(translation))
    for option in term.es.split("/"):
        expected = re.findall(r"\w+", simplify(option))
        if all(any(is_same_word(word, e) for word in words) for e in expected):
            return True
    return False
