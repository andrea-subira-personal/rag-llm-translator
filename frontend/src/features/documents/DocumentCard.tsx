import type { DocumentSummary } from "@as-tra/bff/contract";
import { isActive } from "../../services/documentService";
import DeleteButton from "../../shared/components/DeleteButton";
import FailureNotice from "../../shared/components/FailureNotice";
import ProgressBar from "../../shared/components/ProgressBar";
import { documentHref } from "../../shared/hooks/useHashRoute";

interface Props {
  document: DocumentSummary;
  onChanged: () => void;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" });
}

export default function DocumentCard({ document, onChanged }: Props) {
  const { id, status, segments, words, flagged } = document;

  return (
    <li className="card">
      <div>
        <h3>
          <a href={documentHref(id)}>{document.filename}</a>
        </h3>
        <p className="muted">
          {formatDate(document.created_at)}
          {status === "done" && ` · ${segments} segmentos, ${flagged} con avisos`}
        </p>
      </div>

      {isActive(document) && <ProgressBar document={document} />}
      {status === "error" && <FailureNotice document={document} onResumed={onChanged} />}
      {status === "review" && <p>El glosario está listo. Falta revisar los términos.</p>}

      <div className="actions">
        {status === "review" && (
          <a className="button" href={documentHref(id)}>
            Revisar términos
          </a>
        )}
        {status === "done" && (
          <>
            <a className="button" href={documentHref(id)}>
              Traducción
            </a>
            <a className="button secondary" href={documentHref(id, "glosario")}>
              Glosario ({words})
            </a>
            <a className="button secondary" href={documentHref(id, "memoria")}>
              Memoria ({segments})
            </a>
            <a className="button secondary" href={documentHref(id, "calidad")}>
              Calidad
            </a>
          </>
        )}
        <DeleteButton document={document} onDeleted={onChanged} />
      </div>
    </li>
  );
}
