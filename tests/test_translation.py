import numpy as np

from backend.core.models import Resources, Segment, Term, Translation
from backend.services.translation_service import TranslationService
from backend.services.vocabulary_service import VocabularyService


class FakeLLM:
    def __init__(self):
        self.prompts = []

    def structured(self, messages, schema):
        self.prompts.append(messages[1].content)
        return schema(translation="texto")


class FakeEmbedder:
    """The first and last texts are alike; the others have nothing in common."""

    def embed(self, texts):
        vectors = np.eye(len(texts), dtype=np.float32)
        vectors[-1] = vectors[0]
        return vectors


SEGMENTS = [Segment(t, "p. 1") for t in ("座金を使う", "ねじ", "軸", "歯車", "座金を外す")]


def translate(results=None):
    llm = FakeLLM()
    found = TranslationService(llm).translate(
        SEGMENTS, Resources(), FakeEmbedder(), with_notes=False, results=results
    )
    return llm.prompts, found


def test_similar_passage_is_sent_with_its_translation():
    prompts, _ = translate([Translation(SEGMENTS[0], "Usar la arandela")])
    assert len(prompts) == 4  # the first segment was already translated
    assert "<pasajes_ya_traducidos>\n座金を使う\n→ Usar la arandela\n" in prompts[-1]


def test_doubtful_passage_is_not_imitated():
    prompts, _ = translate([Translation(SEGMENTS[0], "Mal", warnings=["aviso"])])
    assert "pasajes_ya_traducidos" not in prompts[-1]


def test_partial_result_of_another_division_is_discarded():
    prompts, found = translate([Translation(Segment("otro", "p. 1"), "otro")])
    assert len(prompts) == 5 and found[0].segment == SEGMENTS[0]


def test_interrupted_glossary_keeps_its_meanings():
    known = {"座金": "arandela"}
    entries = VocabularyService(None).build(
        [Segment("座金と軸", "p. 1")], [Term("軸", "eje")], known=known
    )
    assert [e.meaning for e in entries] == ["arandela", "eje"]
