import type { ReviewDocument, VocabularyEntry } from "@as-tra/bff/contract";
import { useState } from "react";
import { type FixedTerms, saveTerms, translateWithTerms } from "../../services/glossaryService";
import { errorMessage } from "../../services/httpClient";
import ErrorMessage from "../../shared/components/ErrorMessage";
import TermRow from "./TermRow";
import "./glossary.css";

const PAGE_SIZE = 50;

interface Props {
  document: ReviewDocument;
  onStarted: () => void;
}

/** Only nouns and verbs can be fixed. The most repeated ones go first because they matter most. */
function selectTerms(glossary: VocabularyEntry[]): VocabularyEntry[] {
  return glossary
    .filter((entry) => entry.is_noun || entry.verb_forms.length > 0)
    .sort((a, b) => b.count - a.count);
}

function translateLabel(fixedCount: number): string {
  if (fixedCount === 0) return "Traducir sin fijar términos";
  return `Traducir con ${fixedCount} ${fixedCount === 1 ? "término fijado" : "términos fijados"}`;
}

export default function TermReview({ document, onStarted }: Props) {
  const [terms, setTerms] = useState(() => selectTerms(document.glossary));
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const fixed = terms.filter((entry) => entry.fixed);

  function change(term: string, changes: Partial<VocabularyEntry>) {
    setSaved(false);
    setTerms((current) =>
      current.map((entry) => (entry.term === term ? { ...entry, ...changes } : entry)),
    );
  }

  async function submit(
    send: (id: string, terms: FixedTerms) => Promise<unknown>,
    onSuccess: () => void,
  ) {
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      await send(document.id, Object.fromEntries(fixed.map((e) => [e.term, e.meaning])));
      onSuccess();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="review">
      <h2>Revisa los términos antes de traducir</h2>
      <p className="muted">
        Marca los que deban traducirse siempre igual y corrige su traducción si hace falta. Conviene
        fijar términos técnicos, no palabras corrientes. Los verbos están en su forma de
        diccionario: escribe su traducción en infinitivo. Primero aparecen los más repetidos.
      </p>
      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Fijar</th>
              <th>Término</th>
              <th>Traducción</th>
              <th>Veces</th>
            </tr>
          </thead>
          <tbody>
            {terms.slice(0, visible).map((entry) => (
              <TermRow
                key={entry.term}
                entry={entry}
                onChange={(changes) => change(entry.term, changes)}
              />
            ))}
          </tbody>
        </table>
      </div>
      {visible < terms.length && (
        <button className="secondary" onClick={() => setVisible(visible + PAGE_SIZE)}>
          Mostrar más ({terms.length - visible})
        </button>
      )}
      {error && <ErrorMessage text={error} />}
      {saved && (
        <p className="muted" role="status">
          Cambios guardados. Puedes seguir más tarde.
        </p>
      )}
      <div className="actions sticky">
        <button disabled={busy} onClick={() => submit(translateWithTerms, onStarted)}>
          {translateLabel(fixed.length)}
        </button>
        <button
          className="secondary"
          disabled={busy}
          onClick={() => submit(saveTerms, () => setSaved(true))}
        >
          Guardar y seguir luego
        </button>
      </div>
    </section>
  );
}
