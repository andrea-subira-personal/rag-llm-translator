from backend.core.models import Segment, Term
from backend.services.vocabulary_service import VocabularyService


class FakeLLM:
    def __init__(self):
        self.prompts = []

    def structured(self, messages, schema):
        self.prompts.append(messages[1][1])
        words = schema.model_json_schema()["required"]
        return schema.model_validate({word: f"significado de {word}" for word in words})


def test_compounds_verbs_and_readings():
    text = "締付トルクを確認し、カバーを取り外さない。"
    words = VocabularyService(FakeLLM()).find_words(text)
    assert words == [
        ("締付トルク", "しめつけとるく", True),
        ("確認", "かくにん", True),
        ("カバー", "", True),
        ("取り外す", "とりはずす", False),
    ]


def test_numbers_counters_and_common_words_are_left_out():
    words = [w for w, _, _ in VocabularyService(FakeLLM()).find_words("500時間ごとに点検する場合")]
    assert words == ["点検"]


def test_build_counts_and_respects_the_general_glossary():
    llm = FakeLLM()
    segments = [Segment("軸と軸受", "p. 1"), Segment("軸受", "p. 2")]
    entries = VocabularyService(llm).build(segments, [Term("軸受", "rodamiento")])
    found = {e.term: (e.meaning, e.count, e.locations) for e in entries}
    assert found == {
        "軸": ("significado de 軸", 1, ["p. 1"]),
        "軸受": ("rodamiento", 2, ["p. 1", "p. 2"]),
    }
    assert "- 軸受" not in llm.prompts[0]  # already fixed, so the model is not asked


def test_politeness_and_names_are_left_out():
    words = [w for w, _, _ in VocabularyService(FakeLLM()).find_words("田中様、ご確認ください。")]
    assert words == ["確認"]
