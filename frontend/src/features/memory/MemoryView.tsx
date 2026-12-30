import type { Translation } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";
import Paginated from "../../shared/components/Paginated";
import "./memory.css";

export default function MemoryView({ translations }: { translations: Translation[] }) {
  const { memory, location } = useTexts();

  return (
    <>
      <p className="muted">{memory.summary}</p>
      <Paginated items={translations}>
        {(visible, start) => (
          <ol className="panel pairs" start={start + 1}>
            {visible.map(({ segment, text }, index) => (
              <li key={start + index}>
                <small>{location(segment.location)}</small>
                <p lang="ja">{segment.text}</p>
                <p lang="es">{text}</p>
              </li>
            ))}
          </ol>
        )}
      </Paginated>
    </>
  );
}
