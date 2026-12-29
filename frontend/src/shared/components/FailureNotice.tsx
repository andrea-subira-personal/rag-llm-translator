import type { DocumentSummary } from "@as-tra/bff/contract";
import { useState } from "react";
import { resumeDocument } from "../../services/documentService";
import { errorMessage } from "../../services/httpClient";
import ErrorMessage from "./ErrorMessage";

interface Props {
  document: DocumentSummary;
  onResumed: () => void;
}

export default function FailureNotice({ document, onResumed }: Props) {
  const [error, setError] = useState("");
  const hasProgress = document.segments > 0;

  async function resume() {
    try {
      await resumeDocument(document.id);
      onResumed();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  return (
    <div className="failure">
      <ErrorMessage text={error || document.error} />
      {hasProgress && <p className="muted">Segmentos ya traducidos: {document.segments}</p>}
      {document.can_resume && (
        <button onClick={resume}>{hasProgress ? "Continuar" : "Reintentar"}</button>
      )}
    </div>
  );
}
