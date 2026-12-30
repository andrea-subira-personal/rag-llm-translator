"""Terms of a document that the user corrects and fixes before translating it."""

from backend.core.models import Document, Term


class InvalidTerm(Exception):
    pass


def fix_terms(document: Document, meanings: dict[str, str]) -> None:
    """Fix exactly these terms, with these translations, and release all the others."""
    entries = {entry.term: entry for entry in document.glossary or [] if entry.can_be_fixed}
    for term, meaning in meanings.items():
        if term not in entries:
            raise InvalidTerm(f"«{term}» no se puede fijar en este texto.")
        if not meaning.strip():
            raise InvalidTerm(f"Falta la traducción de «{term}».")

    for term, entry in entries.items():
        entry.fixed = term in meanings
        if entry.fixed and entry.meaning != meanings[term].strip():
            entry.meaning, entry.origin = meanings[term].strip(), "usuario"


def fixed_terms(document: Document) -> tuple[list[Term], list[str]]:
    """The fixed terms, and the other words of the document as they appear in it."""
    glossary = document.glossary or []
    return (
        [Term(e.term, e.meaning, forms=e.verb_forms) for e in glossary if e.fixed],
        [form for e in glossary if not e.fixed for form in e.verb_forms or [e.term]],
    )
