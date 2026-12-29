import type { Translation } from "@as-tra/bff/contract";
import "./translation.css";

export default function TranslationView({ translations }: { translations: Translation[] }) {
  return (
    <article className="panel reading">
      {translations.map((translation, index) => (
        <div key={index}>
          <p>{translation.text}</p>
          {translation.warnings.map((warning) => (
            <p key={warning} className="warning">
              Aviso: {warning}
            </p>
          ))}
          {translation.notes.map((note) => (
            <p key={note} className="note">
              Nota: {note}
            </p>
          ))}
        </div>
      ))}
    </article>
  );
}
