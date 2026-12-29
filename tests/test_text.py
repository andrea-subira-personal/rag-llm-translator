import pytest

from backend.core.text import is_japanese, join_lines, normalize, split_long


def test_wrapped_japanese_lines_are_joined_without_spaces():
    assert join_lines("作業を開始する前に、必ず主電源を切\nってください。\n次の文です。") == [
        "作業を開始する前に、必ず主電源を切ってください。",
        "次の文です。",
    ]


def test_heading_is_not_joined_to_the_paragraph():
    lines = join_lines("安全\n作業を開始する前に、必ず主電源を切ってください。")
    assert lines[0] == "安全"


def test_split_long_keeps_sentences_and_text():
    text = "一つ目の文です。二つ目の文です。終わりのない文"
    parts = split_long(text, limit=10)
    assert "".join(parts) == text
    assert parts[0] == "一つ目の文です。"


def test_pdf_radicals_become_kanji():
    assert normalize("\u2ed1期間") == "長期間"


@pytest.mark.parametrize(
    "text",
    [
        "ポンプの軸を点検してください。",
        "部品番号 | 数量 | ボルト | ナット | PX-202",  # a table with katakana only
        "軸を点検する",  # hiragana only
        "Model PX-202 (Power Supply Unit, 24V DC) の電源を必ず切ってから作業してください。",
    ],
)
def test_japanese_is_accepted(text):
    assert is_japanese(text)


@pytest.mark.parametrize(
    "text",
    [
        "Revise el eje de la bomba.",
        "Check the pump shaft before starting.",
        "Проверьте вал насоса.",
        "펌프 축을 점검하십시오.",
        "请检查水泵的轴，然后关闭电源。",  # simplified Chinese
        "請檢查水泵的軸，然後關閉電源。",  # traditional Chinese
        "La palabra japonesa 改善 (kaizen) significa mejora continua en la empresa.",
        "部品番号 | 数量 | 単価",  # only kanji: it could be Chinese
        "12345 - 67",
    ],
)
def test_other_languages_are_refused(text):
    assert not is_japanese(text)
