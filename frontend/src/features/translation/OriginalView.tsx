import type { Translation } from "@as-tra/bff/contract";
import "./translation.css";

/** The Japanese text alone, laid out like the translation. */
export default function OriginalView({ translations }: { translations: Translation[] }) {
  return (
    <article className="panel reading" lang="ja">
      {translations.map(({ segment }, index) => (
        <div key={index}>
          <p>{segment.text}</p>
        </div>
      ))}
    </article>
  );
}
