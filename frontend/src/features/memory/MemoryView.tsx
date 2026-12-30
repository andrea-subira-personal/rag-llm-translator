import type { Translation } from "@as-tra/bff/contract";
import Paginated from "../../shared/components/Paginated";
import "./memory.css";

export default function MemoryView({ translations }: { translations: Translation[] }) {
  return (
    <>
      <p className="muted">Original y traducción de este texto. No influyen en otros textos.</p>
      <Paginated items={translations}>
        {(visible, start) => (
          <ol className="panel pairs" start={start + 1}>
            {visible.map(({ segment, text }, index) => (
              <li key={start + index}>
                <small>{segment.location}</small>
                <p lang="ja">{segment.text}</p>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        )}
      </Paginated>
    </>
  );
}
