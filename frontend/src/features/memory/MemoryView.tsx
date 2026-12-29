import type { Translation } from "@as-tra/bff/contract";
import "./memory.css";

export default function MemoryView({ translations }: { translations: Translation[] }) {
  return (
    <>
      <p className="muted">Original y traducción de este texto. No influyen en otros textos.</p>
      <ol className="panel pairs">
        {translations.map(({ segment, text }, index) => (
          <li key={index}>
            <small>{segment.location}</small>
            <p lang="ja">{segment.text}</p>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
