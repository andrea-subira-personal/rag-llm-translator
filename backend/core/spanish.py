"""Recognise a Spanish verb in any of its forms, without a dictionary."""

import re

INFINITIVE = re.compile(r"(\w{2,})(?:ar|er|ir)(?:se)?")

# Changes at the end of the stem: aplicar / aplique, proteger / proteja, reducir / reduzca
CONSONANTS = {
    "gu": ("gu", "g"),
    "c": ("c", "qu", "z", "zc", "j", "g"),
    "g": ("g", "gu", "j"),
    "z": ("z", "c"),
}
# Changes in its last vowel: comprobar / compruebe, medir / mida
VOWELS = {"e": ("e", "ie", "i"), "o": ("o", "ue", "u")}
# Stems that do not follow those rules: hacer / hecho, abrir / abierto
IRREGULAR = {
    "hac": ("hech", "har", "hiz"),
    "pon": ("pus", "puest"),
    "ten": ("tuv",),
    "olv": ("uelt",),
    "abr": ("abiert",),
    "cubr": ("cubiert",),
    "romp": ("rot",),
    "escrib": ("escrit",),
}


def stem_variants(stem: str) -> set[str]:
    ending = next((e for e in CONSONANTS if stem.endswith(e)), "")
    base = stem.removesuffix(ending)
    consonants = CONSONANTS.get(ending, ("",))

    bases = {base}
    if vowel := re.fullmatch(r"(.*)([eo])([^aeiou]*)", base):
        before, letter, after = vowel.groups()
        bases = {before + change + after for change in VOWELS[letter]}

    variants = {b + consonant for b in bases for consonant in consonants}
    for regular, changes in IRREGULAR.items():
        if stem.endswith(regular):
            variants |= {stem.removesuffix(regular) + change for change in changes}
    return variants


def is_form_of(word: str, infinitive: str) -> bool:
    """Whether a word can be a form of a verb. Both in lower case and without accents.

    It is deliberately tolerant: a wrong warning costs more than a missed one, because the
    model would be asked to correct a good translation.
    """
    match = INFINITIVE.fullmatch(infinitive)
    if not match:
        return False
    variants = "|".join(sorted(stem_variants(match.group(1))))
    return re.match(rf"(?:{variants})(?:[aeiouyg]|dr)", word) is not None
