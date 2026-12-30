import pytest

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
        ("締付トルク", "しめつけとるく", True, ""),
        ("確認する", "かくにんする", False, "確認し"),
        ("カバー", "", True, ""),
        ("取り外す", "とりはずす", False, "取り外さ"),
    ]


@pytest.mark.parametrize(
    ("text", "verb"),
    [
        ("部品を取り外してください", "取り外す"),
        ("電源を切り替えます", "切り替える"),
        ("カバーが取り付けられた", "取り付ける"),
        ("電源を切って", "切る"),
        ("図を見て", "見る"),
        ("フィルタを清掃いたします", "清掃する"),
        ("圧力が設定される", "設定する"),
        ("リセットできる", "リセットする"),
    ],
)
def test_verbs_are_in_dictionary_form(text, verb):
    verbs = [w for w in VocabularyService(FakeLLM()).find_words(text) if w.verb_form]
    assert [w.term for w in verbs] == [verb]
    assert verbs[0].verb_form in text


def test_a_noun_and_its_verb_are_different_entries():
    segments = [Segment("点検の前に", "p. 1"), Segment("点検して、また点検します", "p. 2")]
    entries = VocabularyService(FakeLLM()).build(segments, [])
    found = {e.term: (e.count, e.is_noun, e.verb_forms) for e in entries}
    assert found == {"点検": (1, True, []), "点検する": (2, False, ["点検し"])}


def test_numbers_counters_and_common_words_are_left_out():
    words = [w.term for w in VocabularyService(FakeLLM()).find_words("500時間ごとに点検する場合")]
    assert words == ["点検する"]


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
    words = [w.term for w in VocabularyService(FakeLLM()).find_words("田中様、ご確認ください。")]
    assert words == ["確認"]
