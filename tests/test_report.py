from backend.core.models import Document, Segment, Term, Translation, VocabularyEntry
from backend.services.report_service import build_report


def translation(ja, es, **extra):
    return Translation(Segment(ja, "p. 1"), es, **extra)


def test_report_measures_terms_and_orders_segments():
    long = "とても長い日本語の文章がここに書かれています。"
    normal = translation(long, "Una traducción de longitud normal para este texto.")
    translations = [normal] * 12
    translations[3] = translation("軸を回す", "Gire el eje", notes=["duda"])
    warning = "No usa el glosario: 漏れ → fuga"
    translations[5] = translation("軸と漏れ", "El árbol y la pérdida", warnings=[warning])
    translations[8] = translation(long, "Corta.")
    document = Document("a", "a.txt", "", translations=translations)
    document.glossary = [VocabularyEntry("軸", "じく", "eje", 2, [], True, "usuario", True)]

    report = build_report(document, [Term("漏れ", "fuga")])
    results = {t.term: (t.origin, t.found, t.respected, t.failed) for t in report.terms}
    assert results == {"軸": ("texto", 2, 1, [5]), "漏れ": ("general", 1, 0, [5])}
    levels = [(s.index, s.level) for s in report.to_review]
    assert levels == [(8, "high"), (5, "medium"), (3, "low")]
