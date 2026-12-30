import type { DocumentSummary } from "@as-tra/bff/contract";
import type { Texts } from "../../i18n/es";
import { useTexts } from "../../i18n/language";

function describe(
  { status, stage, done, total }: DocumentSummary,
  texts: Texts["progress"],
): string {
  if (status === "queued") return texts.queued;
  if (total === 0) return `${texts.stages[stage]}…`;
  const count = stage === "glossary" ? texts.words : texts.segments;
  return `${texts.stages[stage]}: ${count(done, total)}`;
}

export default function ProgressBar({ document }: { document: DocumentSummary }) {
  const { progress } = useTexts();

  // Without a value, the browser shows an animated bar: working, but no progress to report yet
  const value = document.status === "queued" ? 0 : document.done || undefined;

  return (
    <div>
      <progress aria-label={progress.label} value={value} max={document.total || 1} />
      <p role="status" className="muted">
        {describe(document, progress)}
      </p>
    </div>
  );
}
