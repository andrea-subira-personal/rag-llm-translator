"""Figures with their unit and their limit, read with the rules of each language.

Everything here is meant to be tolerant: what is not recognised is None, and None is never an error.
"""

import re
from dataclasses import dataclass
from decimal import Decimal

from backend.core.text import normalize

AT_LEAST, AT_MOST, LESS, MORE = "以上", "以下", "未満", "超"

NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
SPACED_THOUSANDS = re.compile(r"(?<![\d.,])\d{1,3}(?: \d{3})+(?![\d.,]*\d)")
CODE = re.compile(r"[A-Za-z][-_]?$")  # what goes before the figure of AC-150, M8 or v1.234

# The same symbol in both languages. Compounds such as mm/s are not in the list, so only their
# figure is checked. After NFKC, ℃ is °C, ㎜ is mm and m² is m2.
SYMBOLS = (
    "MPa kPa hPa Pa bar psi mm2 cm2 m2 mm3 cm3 m3 mm cm km μm nm m kg mg g t mL L kV mV V kW MW W "
    "mA kA A kHz MHz GHz Hz kN N dB rpm % °C °F ms s min h"
).split()
# Other ways to write them. One that can mean several units is accepted for any of them.
JAPANESE_UNITS = {
    r"N[・·⋅.]?m": "N·m",
    "ミリメートル|ミリ": "mm",
    "センチメートル|センチ": "cm",
    "キロメートル": "km",
    "メートル": "m",
    "キログラム": "kg",
    "グラム": "g",
    "トン": "t",
    "リットル": "L",
    "パーセント": "%",
    "度": "°C °F °",
    "時間": "h",
    "分(?!の)": "min",
    "秒": "s",
    "日間": "días",
    "週間": "semanas",
    "[かヶケカ]月": "meses",
    "年間": "años",
}
SPANISH_UNITS = {
    r"N[ ·⋅.]?m|newtons?[ -]metros?": "N·m",
    "megapascales": "MPa",
    "kilopascales": "kPa",
    "bares": "bar",
    "milímetros?": "mm",
    "centímetros?": "cm",
    "kilómetros?": "km",
    "metros?": "m",
    "kilogramos?|kilos?": "kg",
    "gramos?": "g",
    "toneladas?": "t",
    "litros?|l": "L",
    "por ciento": "%",
    "grados (?:centígrados|Celsius)|oC|° C": "°C",  # NFKC turns the º of "80 ºC" into an o
    "grados?|°": "°C °F °",
    "voltios?": "V",
    "vatios?": "W",
    "kilovatios?": "kW",
    "amperios?": "A",
    "hercios?": "Hz",
    r"r\.p\.m\.|revoluciones por minuto": "rpm",
    "horas?": "h",
    "minutos?": "min",
    "segundos?": "s",
    "días?": "días",
    "semanas?": "semanas",
    "mes(?:es)?": "meses",
    "años?": "años",
}


def _unit_patterns(names: dict[str, str]) -> list[tuple[re.Pattern[str], frozenset[str]]]:
    patterns = [(pattern, frozenset(units.split())) for pattern, units in names.items()]
    patterns += [(re.escape(symbol), frozenset([symbol])) for symbol in SYMBOLS]
    # Not followed by a letter or "/": the "m" of "mm", or the "mm" of "mm/s", is another unit
    return [(re.compile(rf"\s?(?:{p})(?![A-Za-zÀ-ÿμ/])"), units) for p, units in patterns]


UNITS = {"ja": _unit_patterns(JAPANESE_UNITS), "es": _unit_patterns(SPANISH_UNITS)}

# "80°C以上にしない" (do not reach 80) has many correct translations, so its limit is not checked
JAPANESE_LIMIT = re.compile(
    r"\s?[^\d\s、。,.]{0,6}?(?:"
    r"(?P<negated>(?:以上|以下|未満)(?:に|と|で)?は?(?:し|なら|なっては|しては)?(?:ない|なら|いけ|ず|ません))|"
    r"(?P<not_more>を?超え(?:ない|ず|ません|ては))|"
    r"(?P<limit>以上|以下|未満)|(?P<more>を?超(?:え|過|(?=[、。\s)の]|$))))"
)

# 10万 is 100.000, and 100万 can be written "1 millón"
JAPANESE_SCALES = [(re.compile("万"), 10**4), (re.compile("億"), 10**8)]
SPANISH_SCALES = [(re.compile(r"\s?mil\b"), 10**3), (re.compile(r"\s?mill(?:ón|ones)\b"), 10**6)]

_LINK = r"(?:\s+(?:de|del|a|al|que|los|las|el|la|unos|unas))*\s*$"
_NOT = (
    r"\b(?:no|nunca|sin)\s+(?:(?:se|lo|la|que|debe\w*|deber\w*|puede\w*|podr\w*|permita|deje|"
    r"sean?|es|son|ser|hay[ae]n?|han?)\s+)*"
)
_ABOVE = r"(?:super\w+|exced\w+|sobrepas\w+|rebas\w+|más|mayor(?:es)?|por encima)"
_BELOW = r"(?:menos|inferior(?:es)?|menor(?:es)?|por debajo|baj[ae]\w*)"
_REACH = r"(?:alcan\w+|lleg\w+)"
# In this order: "no supere" has to be recognised before "supere"
BEFORE = [
    (AT_MOST, _NOT + _ABOVE),
    (AT_LEAST, _NOT + _BELOW),
    (LESS, _NOT + _REACH),
    (AT_LEAST, rf"(?:igual\w*|{_REACH}) (?:o|y) {_ABOVE}|{_ABOVE} o (?:igual\w*|{_REACH})"),
    (AT_MOST, rf"igual\w* o {_BELOW}|{_BELOW} o igual\w*"),
    (AT_LEAST, rf"al menos|mínim[oa]|a partir|desde|{_REACH}"),
    (AT_MOST, r"hasta|máxim[oa]"),
    (MORE, rf"\b{_ABOVE}"),
    (LESS, rf"\b{_BELOW}"),
]
AFTER = [
    (AT_LEAST, r"\s*(?:,\s*)?(?:o (?:más|superior|mayor|por encima)|como mínimo|en adelante)"),
    (AT_MOST, r"\s*(?:,\s*)?(?:o (?:menos|inferior|menor|por debajo)|como máximo)"),
]
BEFORE_PATTERNS = [(limit, re.compile(f"(?:{pattern}){_LINK}")) for limit, pattern in BEFORE]
AFTER_PATTERNS = [(limit, re.compile(pattern)) for limit, pattern in AFTER]


@dataclass(frozen=True)
class Quantity:
    """`text` is the figure with its unit, and `figure` the figure as it is written."""

    text: str
    figure: str
    value: Decimal | str  # a string for what is not a number: section 3.2.1
    units: frozenset[str] | None
    limit: str | None
    is_code: bool

    def same_figure(self, other: "Quantity") -> bool:
        copied = (self.is_code or other.is_code) and self.figure == other.figure
        return copied or self.value == other.value


def _find_unit(text: str, start: int, language: str) -> tuple[frozenset[str] | None, int]:
    """The longest unit that starts there, and where it ends."""
    units, end = None, start
    for pattern, candidates in UNITS[language]:
        match = pattern.match(text, start)
        if match and match.end() > end:
            units, end = candidates, match.end()
    return units, end


def _find_scale(
    text: str, start: int, scales: list[tuple[re.Pattern[str], int]]
) -> tuple[int, int]:
    for pattern, scale in scales:
        if match := pattern.match(text, start):
            return scale, match.end()
    return 1, start


def japanese_quantities(text: str) -> list[Quantity]:
    """In Japanese the point is always decimal, and the comma separates thousands or a list."""
    text = normalize(text)
    found = []
    for match in NUMBER.finditer(text):
        figure = match.group()
        is_code = bool(CODE.search(text[: match.start()]))
        is_clock = text[: match.start()].endswith("時")  # 8時30分 can be written 8:30
        scale, end = _find_scale(text, match.end(), JAPANESE_SCALES)
        units = None
        if not (is_code or is_clock):
            units, end = _find_unit(text, end, "ja")

        limit = None
        if after := JAPANESE_LIMIT.match(text, end):
            if after["not_more"]:
                limit = AT_MOST
            elif after["more"]:
                limit = MORE
            else:
                limit = after["limit"]

        whole = text[match.start() : end]
        if re.fullmatch(r"\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?", figure):
            value = Decimal(figure.replace(",", "")) * scale
            found.append(Quantity(whole, figure, value, units, limit, is_code))
        elif "," in figure:  # 図1,2: two figures, and the unit belongs to the last one
            *others, last = figure.split(",")
            found += [Quantity(n, n, _plain(n), None, None, is_code) for n in others]
            text_of_last = last + text[match.end() : end]
            found.append(Quantity(text_of_last, last, _plain(last), units, limit, is_code))
        else:
            found.append(Quantity(whole, figure, figure, units, limit, is_code))
    return found


def _plain(figure: str) -> Decimal | str:
    return figure if figure.count(".") > 1 else Decimal(figure)


def _spanish_value(figure: str) -> Decimal | str:
    """1.500 is one thousand five hundred, 1,500 is one and a half, and both 1,5 and 1.5 are valid."""
    if re.fullmatch(r"[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?", figure):
        return Decimal(figure.replace(".", "").replace(",", "."))
    if re.fullmatch(r"[1-9]\d{0,2}(?:,\d{3})+\.\d+|[1-9]\d{0,2}(?:,\d{3}){2,}", figure):
        return Decimal(figure.replace(",", ""))  # English style, but it has only one reading
    if re.fullmatch(r"\d+(?:[.,]\d+)?", figure):
        return Decimal(figure.replace(",", "."))
    return figure


def _spanish_limit(before: str, after: str) -> str | None:
    before = re.split(r"[.;:()|]", before)[-1]
    for limit, pattern in AFTER_PATTERNS:
        if pattern.match(after):
            return limit
    for limit, pattern in BEFORE_PATTERNS:
        if pattern.search(before):
            return limit
    return None


def spanish_quantities(text: str, source: list[Quantity]) -> list[Quantity]:
    """`source` tells whether "1 000" is one thousand or two figures together."""
    values = {quantity.value for quantity in source}

    def join(match: re.Match[str]) -> str:
        joined = match.group().replace(" ", "")
        return joined if Decimal(joined) in values else match.group()

    text = SPACED_THOUSANDS.sub(join, normalize(text))
    lower = text.lower()
    found, previous_end = [], 0
    for match in NUMBER.finditer(text):
        is_code = bool(CODE.search(text[: match.start()]))
        scale, end = _find_scale(text, match.end(), SPANISH_SCALES)
        units, end = (None, end) if is_code else _find_unit(text, end, "es")
        limit = _spanish_limit(lower[previous_end : match.start()], lower[end:])
        figure = match.group()
        value = _spanish_value(figure)
        if isinstance(value, Decimal):
            value *= scale
        whole = text[match.start() : end]
        found.append(Quantity(whole, figure, value, units, limit, is_code))
        previous_end = end
    return found
