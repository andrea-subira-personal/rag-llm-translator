import pytest

from backend.core.models import Term
from backend.services.glossary_service import find_terms, term_is_used


def test_longest_term_wins():
    glossary = [Term("電源", "alimentación"), Term("主電源", "alimentación principal")]
    assert [t.ja for t in find_terms("主電源を切る", glossary)] == ["主電源"]
    assert len(find_terms("主電源と電源", glossary)) == 2


def test_document_terms_replace_general_ones_but_not_inside_other_words():
    general = [Term("漏れ", "fuga"), Term("軸", "árbol")]
    found = find_terms("軸受の油漏れ", general, [Term("軸", "eje")], ["軸受", "油漏れ"])
    assert [t.es for t in found] == ["fuga"]
    found = find_terms("軸と軸受", general, [Term("軸", "eje")], ["軸受"])
    assert [t.es for t in found] == ["eje"]


def test_term_accepts_plural_accents_and_alternatives():
    assert term_is_used(Term("軸受", "rodamiento"), "Cambie los rodamientos.")
    assert term_is_used(Term("感電", "descarga eléctrica/electrocución"), "Riesgo de electrocución")
    assert not term_is_used(Term("見積書", "presupuesto"), "Adjunto la cotización.")


def test_verbs_are_found_in_the_forms_of_the_text():
    verb = Term("切る", "apagar", forms=["切っ", "切り"])
    assert find_terms("電源を切って、また切ります", [], [verb]) == [verb]
    assert find_terms("電源を切り替えます", [], [verb], ["切り替え"]) == []  # another verb


@pytest.mark.parametrize(
    ("verb", "translation"),
    [
        ("desmontar", "Desmonte la cubierta."),
        ("comprobar", "Compruebe el nivel."),
        ("apretar", "Apriételo con la llave."),
        ("verificar", "Verifique la presión."),
        ("proteger", "Proteja el eje."),
        ("reducir", "Reduzca la velocidad."),
        ("medir", "Mida la holgura."),
        ("detener", "La bomba se detuvo."),
        ("sustituir", "Sustituya el filtro."),
        ("abrir", "La válvula está abierta."),
        ("volver a colocar", "Vuelva a colocarla."),
        ("poner en marcha", "Ponga en marcha el motor."),
        ("apagarse", "El equipo se apaga."),
        ("usar", "Use guantes."),
    ],
)
def test_conjugated_verbs_are_accepted(verb, translation):
    assert term_is_used(Term("動詞", verb), translation)


@pytest.mark.parametrize(
    ("verb", "translation"),
    [
        ("desmontar", "Retire la cubierta."),
        ("apagar", "Corte la alimentación."),
        ("usar", "Usted debe parar."),
        ("comprobar", "Revise el nivel."),
    ],
)
def test_other_verbs_are_not_accepted(verb, translation):
    assert not term_is_used(Term("動詞", verb), translation)
