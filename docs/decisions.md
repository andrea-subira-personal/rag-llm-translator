# Decisions

How AS-TRA translates from Japanese to Spanish, and why.

## 001 - Retrieval serves the translation
- **Context:** the text to translate is already known, so classic question-answering RAG adds nothing.
- **Decision:** for each segment, retrieve what improves its translation: glossary terms, approved
  translations, related passages and grammar rules. The two previous segments are always included.
- **Validation:** see [eval-notes](eval-notes.md), glossary use with and without retrieval.

## 002 - Exact match for terms, embeddings for sentences
- **Context:** a term is either in the text or it is not; similarity search could miss it.
- **Decision:** substring match for the glossary (longest term first) and regular expressions for
  grammar. Embeddings only for the translation memory, related passages and questions.
- **Known limitation:** a short term can match inside an unrelated longer word.

## 003 - Japanese-aware segmentation
- **Context:** Japanese has no spaces, so joining PDF lines with a space corrupts words.
- **Decision:** join wrapped lines without a space, split only at sentence ends, normalize with NFKC
  and convert the radical symbols some PDFs return instead of kanji (⻑ → 長).
- **Known limitation:** a paragraph spanning two pages becomes two segments.

## 004 - Only Japanese texts are accepted
- **Context:** with a text in another language, the model would still return something that looks like
  a translation.
- **Decision:** after reading the file and before using the model, check that the text is mainly
  Japanese. Otherwise the process is cancelled and the user sees why. Kanji are not enough, because
  Chinese uses them too: hiragana or katakana are required.
- **Known limitation:** a file with only kanji, such as a short table of parts, is refused.

## 005 - Related passages carry their translation
- **Context:** in a long document, the same term can be translated differently in distant chapters.
- **Decision:** retrieve similar passages among those already translated and send both texts, so that
  the model sees which words it chose. Passages with warnings are left out.
- **Validation:** see [eval-notes](eval-notes.md), "Related passages".
- **Known limitation:** an early wrong choice without a warning is repeated through the document.

## 006 - The user fixes the terms before the translation
- **Context:** meanings proposed by the model are not reliable enough to be enforced without review,
  and a wrong term would be repeated in every chapter.
- **Decision:** the translation waits until the user has reviewed the terms. Only the ones they fix
  are enforced, and they replace the general glossary in that document. This step is optional.
- **Details:** a fixed term does not match inside a longer word of the document: fixing 軸 (shaft) does not affect 軸受 (bearing).
- **Verbs:** shown in dictionary form (辞書形), 取り外す for 取り外してください, and with their translation in
  the infinitive. A noun followed by する is one verb, so 点検 and 点検する can be fixed separately. The
  check accepts any Spanish form: "comprobar" is respected in "compruebe".
- **Known limitation:** terms cannot be changed once the translation has started.
  Potential forms are separate verbs: 読める is not joined to 読む.

## 007 - Documents do not influence each other
- **Context:** a term can need a different translation in another document, and reusing unreviewed
  translations would spread their mistakes.
- **Decision:** the glossary and the translation memory of a document are only for that document.
- **Known limitation:** except for fixed terms, the meaning shown in the glossary may differ from the
  word used in the translation.

## 008 - Only approved translations are reused
- **Context:** storing raw model output would turn its mistakes into examples.
- **Decision:** the general memory, available from the terminal, only stores the sentences marked as
  correct in the review file. Identical sentences are reused without asking the model.

## 009 - Vocabulary from a morphological analyser, meanings from the model
- **Context:** asked for a whole glossary, the model copies phrases instead of words and invents
  readings (軸受 as "じくじゅ"). Janome gives dictionary forms and mostly correct readings.
- **Decision:** Janome finds the words and their readings; the model only gives the meaning that each
  word has in its sentence.
- **Known limitation:** some compound readings are wrong. They can be corrected in `readings.csv`.

## 010 - Checks written in code, with one retry
- **Context:** "80°C以上" (80 or more) can become "supera los 80 °C", even with the grammar rule in
  the prompt.
- **Decision:** check figures, glossary use and leftover Japanese in code. On failure, retry once with
  the problem described; if it persists, warn the user.
- **Figures:** compared as quantities, with their value, unit and limit. Each language has its own
  notation: 1.500 is one and a half in Japanese and 1500 in Spanish. The first version removed points
  and commas, so it accepted 15 for 1.5.
- **Tolerance:** a unit or a limit that is not recognised raises no warning. Too many false alarms would
  cause useless retries, and people would stop reading them.
- **Known limitations:** not detected: swapped figures with the same unit, a figure attached to another
  part, a limit that disappears, a lost minus sign, and compound units such as mm/s.

## 011 - Notes about what the translation assumes
- **Context:** Japanese often omits the subject, the gender or the scope of an expression. When one
  prompt asks for the translation and the notes, the notes are always empty.
- **Decision:** a second call reviews each translation looking only for assumptions.
- **Known limitation:** low recall. It missed two of the three ambiguities prepared to test it.

## 012 - A quality report without a reference translation
- **Context:** users bring their own documents, so there is no correct translation to compare with.
- **Decision:** the report only says where to start reviewing: segments with warnings, fixed terms
  that were not respected, unusually short translations and terms translated in several ways.
- **Consistency:** the model quotes how each repeated noun was translated in up to 6 segments. Code
  discards quotes that are not in the translation and compares the rest.
- **Known limitations:** it measures consistency, not accuracy. A term that is always wrong is not
  detected, and some variants are mistakes of the analysis.

## 013 - Local by code, not by configuration
- **Context:** the documents are confidential. LangChain sends prompts to an external service if
  `LANGSMITH_TRACING` is set, and follows `OLLAMA_HOST` and the system proxy.
- **Decision:** the code fixes the address of Ollama, ignores the proxy and turns tracing off. A test
  sets those variables and checks that the only connection attempted is to this computer.
- **Known limitation:** using Ollama on another computer requires changing the code.
