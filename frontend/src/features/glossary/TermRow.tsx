import type { VocabularyEntry } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";

interface Props {
  entry: VocabularyEntry;
  onChange: (changes: Partial<VocabularyEntry>) => void;
}

export default function TermRow({ entry, onChange }: Props) {
  const { terms } = useTexts();

  return (
    <tr>
      <td>
        <input
          type="checkbox"
          aria-label={terms.fixTerm(entry.term)}
          checked={entry.fixed}
          onChange={(event) => onChange({ fixed: event.target.checked })}
        />
      </td>
      <td lang="ja">
        <span className="term">{entry.term}</span>
        <br />
        <small>{entry.reading}</small>
      </td>
      <td>
        {/* Correcting a translation also fixes it: that is why someone would correct it */}
        <input
          type="text"
          lang="es"
          aria-label={terms.translationOf(entry.term)}
          value={entry.meaning}
          onChange={(event) => onChange({ meaning: event.target.value, fixed: true })}
        />
        {entry.origin === "general" && <small>{terms.inGeneralGlossary}</small>}
      </td>
      <td>{entry.count}</td>
    </tr>
  );
}
