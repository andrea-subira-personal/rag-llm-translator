from backend.core.models import Segment, Translation
from backend.services.consistency_service import ConsistencyService, same_translation, spread
from backend.services.vocabulary_service import VocabularyService


def translation(ja, es, **extra):
    return Translation(Segment(ja, "p. 1"), es, **extra)


def test_endings_are_the_same_translation_but_other_words_are_not():
    assert same_translation("fija", "fijación")
    assert same_translation("fuerza", "fuerza axial")
    assert same_translation("del material", "materiales")
    assert not same_translation("par", "torque")
    assert not same_translation("clases de resistencia", "clasificación de resistencia")


def test_sample_covers_the_whole_document():
    assert spread(list(range(101)), 5) == [0, 25, 50, 75, 100]


def test_different_translations_are_found_and_false_quotes_ignored():
    class FakeLLM:
        answers = iter(["par", "torque", "inventado", "par"])

        def structured(self, messages, schema):
            return schema.model_validate({"トルク": next(self.answers)})

    texts = ["El par es alto", "El torque es bajo", "El par sube", "El par baja"]
    found = ConsistencyService(FakeLLM(), VocabularyService(None)).analyse(
        [translation("トルク", text) for text in texts], enforced=set()
    )
    assert found.analysed == 1
    variants = [(v.text, v.segments) for v in found.terms[0].variants]
    assert variants == [("par", [0, 3]), ("torque", [1])]


def test_general_words_are_not_analysed():
    vocabulary = VocabularyService(None)
    words = ["使用", "重要", "一般的", "強度区分", "定期点検", "トルク"]
    assert [w for w in words if vocabulary.is_specific(w)] == ["強度区分", "定期点検", "トルク"]
