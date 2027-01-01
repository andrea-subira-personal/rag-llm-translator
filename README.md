# AS-TRA

[Español](README.es.md) · [日本語](README.ja.md)

**A local Japanese → Spanish translator** for technical and work documents. It uses a language model
that runs on your own computer: no document ever leaves it.

![Walkthrough: upload a Japanese manual, fix its terms, translate it and review the quality report](docs/images/demo.gif)

*Real run with an AI-generated manual. The waiting times are sped up 8×.*

## What it solves

A language model translates single sentences well, but in a technical document it changes terms
halfway through, confuses limits ("80 °C or more" is not "more than 80 °C") and makes mistakes without
warning. AS-TRA:

- **Retrieves context for each segment** (RAG): fixed terms, grammar rules and similar passages of the
  same document that are already translated.
- **Checks the result with code**, not with the model's opinion: figures, units, limits, terms and
  untranslated text. If something fails, it retries once and, if the problem persists, shows a warning.
- **Leaves the last word to a person**, who fixes the terms before translating and knows which segments
  to review first.

**Limits:** it prepares a draft, not a final translation. It does not read scanned documents, and the
checks do not detect every error of meaning.

**Technology:** Python, FastAPI, LangChain, Ollama, TypeScript, Hono and React.

## Why it is designed this way

### The need

AS-TRA is meant for **translation agencies, companies and freelancers who regularly translate technical
documentation**.

The prototype comes from a real case. Its author has worked professionally as a technical translator from
Japanese to Spanish, with highly complex texts, and ran into this problem: machine translation could speed
up the work, but **the documents were confidential and should not be sent to an external service**, which
is what happens when they are pasted into a web translator or an AI chat.

The requirements follow from there:

- **Confidentiality.** No document leaves the computer.
- **Cost.** It can be used every day without paying for each page.
- **Terminology.** Each client and each document has its own terms, and they must be respected from
  beginning to end.
- **Trust.** A mistake in a figure or a safety limit can be serious, and a fluent translation hides it. The
  tool points out what to review first; the translator has the last word.

### From the need to the technical solution

| Problem | Decision | What it means |
|---|---|---|
| Documents cannot leave the computer | Local models with Ollama | No text is sent to an external service |
| Cost per use | Open models, without a paid API | Translating more pages does not generate a bill |
| It has to work on ordinary hardware | Model quantized to 4 bits, limited context and embeddings computed at the beginning | It fits in an 8 GB graphics card without alternating the two models for every sentence |
| Each document has its own terminology | RAG and fixed terms instead of fine-tuning | A term is corrected at once, without training anything |
| A mistake may go unnoticed | Checks in code and a quality report | The reviewer knows where to start |

**The trade-off:** a larger model in the cloud would probably translate better. AS-TRA gives priority to
privacy and cost, and makes up for it with checks and human review.

## Setup

You need [uv](https://docs.astral.sh/uv/), [Node.js](https://nodejs.org/) 24 and
[Ollama](https://ollama.com/). It has been tested with an 8 GB graphics card.

Clone the repository and run in its folder:

```powershell
ollama pull qwen3.5:9b
ollama pull qwen3-embedding
uv sync
npm install
npm run build
npm run setup
```

`npm run setup` creates the `.env` file with the key shared by the two parts of the server.

## Using it from the browser

```powershell
npm start
```

Open <http://localhost:3000> and upload a document in Japanese; if it is in another language, the
process is cancelled with a notice. Each text has its own space:

- **Translation:** download it as Word, download it as Excel to review it, or print it.
- **Original text:** the Japanese text and nothing else.
- **Glossary:** the vocabulary of the text with its reading, its meaning and where it appears.
- **Translation memory:** the original and the translation, segment by segment. Like the glossary, it
  is shown in pages of 10, 20 or 50 entries.
- **Quality:** where to start reviewing: segments with warnings, fixed terms that were not respected
  and terms that seem to be translated in several ways. It does not guarantee that the rest is correct.

The translation is saved segment by segment. If you close the application, it continues by itself when
you open it again; if it fails, press "Continue".

Before translating, the application stops so that you can **review the terms**: tick the ones that must
always be translated the same way and correct their translation. Nouns and verbs can be fixed, verbs in
their dictionary form (取り外す → "desmontar"), and they only affect that text. To translate without
stopping, untick the option when uploading the file.

The rest of the glossary and the memory are for reference: they do not influence any translation.
"Delete processed text" removes everything stored for that text in `data/documents/<id>/`. It does not
delete the files you have downloaded.

To modify the interface or the BFF with automatic reload, use `npm run dev` and open
<http://localhost:5173>.

The interface is available in Spanish, English and Japanese, with the "ES", "EN" and "JA" buttons in
the header. Only its own texts change: the translation is always from Japanese to Spanish.

## Using it from the terminal

The commands are in English, but their messages and the files they create are in Spanish.

**1. Translate** a PDF with text, Word (`.docx`), Excel (`.xlsx`) or `.txt` file:

```powershell
uv run python main.py translate document.docx
```

It creates two files in `data/output/`: a clean translation in Word and a review sheet in Excel with the
original, the translation, the notes and the automatic warnings (rows in yellow).

**2. Review and approve.** Correct the "Traducción" column, write an `x` under "OK" in the rows that are
right, save and run:

```powershell
uv run python main.py approve data/output/document_docx_revision.xlsx
```

What you approve goes to the memory: identical sentences are reused and similar ones serve as examples.
Approving does not update the Word file that was already created.

**3. Ask** about the document, in Spanish:

```powershell
uv run python main.py ask document.docx "¿Cada cuánto se cambia el aceite?"
```

## Security

The application has no users or permissions: anyone who reaches it can read and delete any text. It only
accepts connections from your own computer; do not expose it to a network or to the internet.

Texts are only sent to Ollama on this computer. `backend/core/local_only.py` fixes its address and turns
off LangSmith tracing, so `OLLAMA_HOST`, `LANGSMITH_TRACING` or a system proxy cannot send them elsewhere.
Only `/docs` needs the internet, to load the Swagger page; it does not send any document.

## What can be adjusted

| File | Contents |
|---|---|
| `data/glossary/glossary.csv` | Your terms, empty at first: `軸受,rodamiento,note`. Mandatory in every text. Separate alternatives with `/` |
| `data/glossary/grammar.csv` | Grammar patterns and how to translate them |
| `data/glossary/readings.csv` | Corrected readings, one per line: `異音,名詞,イオン` (in katakana) |
| `backend/core/config.py` | Models, sizes and thresholds |

## Architecture

```mermaid
flowchart LR
    B[Browser] --> UI["Presentation<br>frontend · React"]
    UI -->|HTTP| BFF["Implementation<br>bff · Hono"]
    BFF -->|internal key| API["Internal API<br>backend · FastAPI"]
    API --> O[Ollama]
    API --> D[(data/documents)]
```

- **Presentation:** screens and nothing else. It only knows the BFF.
- **BFF** (*backend for frontend*): the only entry from the browser. It decides which addresses exist,
  calls the API and prepares the data for each screen.
- **Internal API:** documents, translation and files. It refuses anything that does not come with the
  internal key.

```
backend/
  app.py            creates the application and connects the services
  api/              HTTP routes, without logic
    schemas         what the API receives and returns
    dependencies    services that FastAPI hands to each route
  export_openapi    saves the API description used to generate the BFF types
  core/             configuration, data models and text utilities
  repositories/     reading, writing and deleting on disk
  services/
    llm             the only point of contact with the language model
    embedding       vectors to find similar passages
    upload          validates and stores the file
    parsing         extracts the text and splits it into segments
    vocabulary      creates the glossary of each text
    term_review     terms you fix before translating
    glossary        general glossary and grammar rules
    translation     translates with context
    quality         automatic checks
    consistency     looks for terms translated in several ways
    report          quality report of a text
    processing      background queue: reading, glossary, translation and consistency
    export          download and print
    memory          approved translations (terminal only)
    question        questions about a document (terminal only)
bff/src/
  routes            every address the browser can use
  controllers/      one per feature: they receive the request and call the API
  clients/          the only place that calls the internal API
  views/            prepare the data for a screen
  contract          data shared by the BFF and the interface
  security          refuses requests started by other websites
  types/            API types, generated automatically
frontend/src/
  app/              root component
  content/          texts of "About Us" and the NLP essay, in HTML, one per language
  i18n/             interface texts in Spanish, English and Japanese
  pages/            one per screen: they only combine features
  features/         one folder per feature, with its components and styles
  services/         requests to the BFF, one per responsibility
  shared/           components, hooks and styles used by several features
main.py             use from the terminal
```

### Where to start reading

Follow the path of a document, from the moment it is uploaded until it is shown:

1. `backend/core/models.py`: the data used by the whole program.
2. `backend/api/documents.py` and `schemas.py`: what can be requested from the server and its answers.
3. `backend/services/processing_service.py`: the steps, in order.
4. `backend/services/translation_service.py`: the RAG part, which context the model receives.
5. `backend/services/quality_service.py` and `report_service.py`: how the result is checked.
6. `bff/src/routes.ts` and `controllers/`: what the browser can request and how it is answered.
7. `bff/src/views/qualityView.ts`: an example of data prepared for a screen.
8. `frontend/src/services/` and `pages/DocumentPage.tsx`: how the data is requested and shown.

Why AS-TRA translates this way: [docs/decisions.md](docs/decisions.md).

## Checks

```powershell
uv run pytest
uv run ruff check .
uv run lint-imports
npm run lint
npm run typecheck
npm test
npm run build
```

`lint-imports` checks that each Python layer only uses the ones below it: `api` → `services` →
`repositories` → `core`. The rules are in `pyproject.toml`.

GitHub Actions runs the same checks on every push. None of them needs Ollama, so they verify the code,
not the quality of the translations.

For privacy and copyright reasons, all the test texts come from documents generated with AI; the
repository includes no third-party documents.

If you change what the API returns, update the types:

```powershell
npm run types
```

To try the endpoints by hand, start the application and open `http://127.0.0.1:8000/docs`. Press
**Authorize** and paste the value of `INTERNAL_API_KEY` from `.env`. The requests act on your real
documents, including the ones that delete.

More information: [brief](docs/brief.md) (in Spanish), [translation decisions](docs/decisions.md) and
[results](docs/eval-notes.md).

## License

[MIT](LICENSE)
