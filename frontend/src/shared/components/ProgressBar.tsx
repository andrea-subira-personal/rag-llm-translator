import type { DocumentSummary, Stage } from "@as-tra/bff/contract";

const STAGE_LABELS: Record<Stage, string> = {
  "": "Empezando",
  preparing: "Preparando el documento",
  glossary: "Creando el glosario",
  translation: "Traduciendo",
  quality: "Comprobando la coherencia",
};

function describe({ status, stage, done, total }: DocumentSummary): string {
  if (status === "queued") return "En cola…";
  if (total === 0) return `${STAGE_LABELS[stage]}…`;
  const unit = stage === "glossary" ? "palabras" : "segmentos";
  return `${STAGE_LABELS[stage]}: ${done} de ${total} ${unit}`;
}

export default function ProgressBar({ document }: { document: DocumentSummary }) {
  // Without a value, the browser shows an animated bar: working, but no progress to report yet
  const value = document.status === "queued" ? 0 : document.done || undefined;

  return (
    <div>
      <progress aria-label="Progreso" value={value} max={document.total || 1} />
      <p role="status" className="muted">
        {describe(document)}
      </p>
    </div>
  );
}
