import type { Translation } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";
import "./translation.css";

export default function TranslationView({ translations }: { translations: Translation[] }) {
  const { translation: labels, fromServer } = useTexts();

  return (
    <article className="panel reading">
      {translations.map((translation, index) => (
        <div key={index}>
          <p lang="es">{translation.text}</p>
          {translation.warnings.map((warning) => (
            <p key={warning} className="warning">
              {labels.warning(fromServer(warning))}
            </p>
          ))}
          {translation.notes.map((note) => (
            <p key={note} className="note">
              {labels.note(note)}
            </p>
          ))}
        </div>
      ))}
    </article>
  );
}
