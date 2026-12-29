# Eval notes

## Baseline (2026-12-29)
`qwen3.5:9b`, temperature 0, 22 segments from three fictional documents. The documents,
their glossary and the script were temporary and are not in the repository.

| Setup | Glossary terms | Segments with numbers and limits correct |
|---|---|---|
| No glossary or grammar | 26/37 | 20/22 |
| With glossary and grammar | 37/37 | 22/22 |

Questions: 8/8 (6 cite the key segment, 2 without an answer are refused).

**How to read this**
- Both setups receive previous and related passages; only glossary and grammar change.
- Glossary, samples and questions were written together, and prompts and checks were adjusted
  after seeing these results. This shows that the parts work, not the quality on real documents.
- The checks measure terms and numbers, not whether a translation is good.
- The translation memory is excluded and has only been tested functionally.

## Found by reading the output
- "80°C以上" → "supera los 80 °C" and "15日までに" → "antes del 15": both exclude the limit itself.
  Now checked in code.
- Glossary notes leaked into a translation ("Referencia (código de la pieza)"). Now marked as internal.
- Still literal: "Esperamos que se encuentre bien" for お世話になっております.

## Related passages (2026-12-29)
One real technical PDF, 42 segments, one run each. Terms are not in the general glossary.

| Term | No passages | Japanese only (before) | With translation (now) |
|---|---|---|---|
| 締結 (17 segments): "fijación" / "sujeción" | 4 / 7 | 2 / 6 | 6 / 0 |
| 強度区分 (3): different translations | 2 | 2 | 1 |

- 緩み, ねじ山, 軸力 and 座金 were equally consistent in the three setups.
- Total time was similar: 70 s, 78 s and 73 s.
- **Takeaway:** a modest gain in consistency; Japanese-only passages did not help. The prompt rule
  about reusing terms changed at the same time, so both effects are mixed.
- **Limits:** terms chosen by hand, a short document, and consistency is not the same as accuracy.

## Quality report (2026-12-29)
The same technical PDF, one run: 27 repeated terms analysed, 8 with several translations.

- **Useful:** 強度区分 "clasificación" / "clases de resistencia", 部材 "componente" / "piezas",
  トルク "par" / "torque".
- **Acceptable variation:** 種類, 用途, 使用環境.
- **Mistakes of the analysis:** 締付 "par", 可能性 "variabilidad", トルク "apriete".
- Three errors added on purpose (missing number, cut translation, model doubt) were shown in the
  expected level.
- **Not detected:** 軸受の軸を交換する (replace the shaft of the bearing) was translated as "cambiar
  el rodamiento del eje". Both terms are present, but their relation is reversed.
- **False warning:** "Revisen" for 点検, because the glossary only accepts "revisión".

## Next
- Repeat with 2 or 3 real documents and score each segment: correct, minor edit or wrong.
- Translate a whole book and repeat the comparison between distant chapters.
