import type { Level, SegmentToReview } from "@as-tra/bff/contract";

const LEVELS: { level: Level; title: string }[] = [
  { level: "high", title: "Revisar primero" },
  { level: "medium", title: "Términos sin respetar" },
  { level: "low", title: "Dudas del modelo" },
];

export default function SegmentsToReview({ segments }: { segments: SegmentToReview[] }) {
  return (
    <section>
      <h3>Fragmentos para revisar</h3>
      {segments.length === 0 && <p className="muted">Ningún fragmento tiene avisos ni dudas.</p>}
      {LEVELS.map(({ level, title }) => {
        const matching = segments.filter((segment) => segment.level === level);
        if (matching.length === 0) return null;
        return (
          <details key={level} open={level !== "low"}>
            <summary>
              {title} ({matching.length})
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
  return (
    <li>
      <small>{segment.location}</small>
      <p lang="ja">{segment.original}</p>
      <p>{segment.text}</p>
      {segment.reasons.map((reason) => (
        <p key={reason} className={segment.level === "low" ? "muted" : "reason"}>
          {reason}
        </p>
      ))}
    </li>
  );
}
