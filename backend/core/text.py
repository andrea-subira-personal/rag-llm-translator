"""Japanese text helpers: normalization, line joining and sentence splitting."""

import re
import unicodedata

from backend.core.config import MAX_SEGMENT_CHARS

KANA = re.compile(r"[\u3040-\u30ff]")
KANJI = re.compile(r"[\u3400-\u9fff]")
JAPANESE = re.compile(r"[\u3040-\u30fa\u30fc-\u30ff\u3400-\u9fff々〆]")
SENTENCE_END = tuple("。！？!?")
LIST_ITEM = re.compile(r"^\s*(?:[・●■◆※①-⑳]|[(（]?\d+[.)）．、]|第\d+)")

MIN_JAPANESE = 0.15  # share of the letters; manuals often include English names and codes
MIN_KANA = 0.05  # share of the Japanese characters: Chinese texts may include a decorative の

# Some PDFs return radical symbols that look like kanji and NFKC does not convert
RADICALS = str.maketrans("⻑⻄⻘⻝⻩⻲⻤⻭⺠⻁⺟⻨⻯⻫", "長西青食黄亀鬼歯民虎母麦竜斉")


def normalize(text: str) -> str:
    """NFKC: full-width digits and half-width katakana become their usual form."""
    return unicodedata.normalize("NFKC", text).translate(RADICALS)


def has_japanese(text: str) -> bool:
    return bool(JAPANESE.search(text))


def is_japanese(text: str) -> bool:
    """Whether a whole document is mainly in Japanese.

    Kanji are not enough, because Chinese uses them too: hiragana or katakana are required.
    """
    letters = [c for c in text if c.isalpha()]
    kana = sum(bool(KANA.match(c)) for c in letters)
    japanese = kana + sum(bool(KANJI.match(c)) for c in letters)
    return kana > 0 and japanese >= len(letters) * MIN_JAPANESE and kana >= japanese * MIN_KANA


def join_lines(text: str) -> list[str]:
    """Rebuild paragraphs from PDF lines.

    Japanese has no spaces, so wrapped lines are joined without one. A line is
    considered wrapped when it is nearly as long as the longest line of the page
    and does not end a sentence.
    """
    lines = [line.strip() for line in text.splitlines()]
    longest = max((len(line) for line in lines), default=0)
    paragraphs, current = [], ""

    for line in lines:
        if not line or LIST_ITEM.match(line):
            if current:
                paragraphs.append(current)
            current = ""
        if not line:
            continue

        needs_space = current[-1:].isascii() and line[0].isascii() and current
        current += (" " if needs_space else "") + line

        if line.endswith(SENTENCE_END) or len(line) < longest * 0.8:
            paragraphs.append(current)
            current = ""

    if current:
        paragraphs.append(current)
    return paragraphs


def split_long(text: str, limit: int = MAX_SEGMENT_CHARS) -> list[str]:
    """Split a long paragraph at sentence ends, never in the middle of a sentence."""
    if len(text) <= limit:
        return [text]

    parts, current = [], ""
    for sentence in re.findall(r"[^。！？]*[。！？]+[」』）)]*|[^。！？]+$", text):
        if current and len(current) + len(sentence) > limit:
            parts.append(current)
            current = ""
        current += sentence
    if current:
        parts.append(current)
    return parts
