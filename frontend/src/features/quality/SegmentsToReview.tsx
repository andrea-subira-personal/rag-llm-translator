import type { Level, SegmentToReview } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";

const LEVELS: Level[] = ["high", "medium", "low"];

export default function SegmentsToReview({ segments }: { segments: SegmentToReview[] }) {
  const { quality } = useTexts();

  return (
    <section>
      <h3>{quality.segments}</h3>
      {segments.length === 0 && <p className="muted">{quality.noSegments}</p>}
      {LEVELS.map((level) => {
        const matching = segments.filter((segment) => segment.level === level);
        if (matching.length === 0) return null;
        return (
          <details key={level} open={level !== "low"}>
            <summary>
              {quality.levels[level]} ({matching.length})
            </summary>
            <ul className="panel findings">
              {matching.map((segment) => (
                <Finding key={segment.index} segment={segment} />
              ))}
            </ul>
          </details>
        );
      })}
    </section>
  );
}

function Finding({ segment }: { segment: SegmentToReview }) {
  const { fromServer, location } = useTexts();

  return (
    <li>
      <small>{location(segment.location)}</small>
      <p lang="ja">{segment.original}</p>
      <p lang="es">{segment.text}</p>
      {segment.reasons.map((reason) => (
        <p key={reason} className={segment.level === "low" ? "muted" : "reason"}>
          {fromServer(reason)}
        </p>
      ))}
    </li>
  );
}
