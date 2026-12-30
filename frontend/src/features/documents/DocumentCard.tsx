import type { DocumentSummary } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";
import { isActive } from "../../services/documentService";
import DeleteButton from "../../shared/components/DeleteButton";
import FailureNotice from "../../shared/components/FailureNotice";
import ProgressBar from "../../shared/components/ProgressBar";
import { documentHref } from "../../shared/hooks/useHashRoute";

interface Props {
  document: DocumentSummary;
  onChanged: () => void;
}

function formatDate(date: string, locale: string): string {
  return new Date(date).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
}

export default function DocumentCard({ document, onChanged }: Props) {
  const { id, status, segments, flagged } = document;
  const { documents, locale } = useTexts();

  return (
    <li className="card">
      <div>
        <h3>
          <a href={documentHref(id)}>{document.filename}</a>
        </h3>
        <p className="muted">
          {formatDate(document.created_at, locale)}
          {status === "done" && ` · ${documents.result(segments, flagged)}`}
        </p>
      </div>

      {isActive(document) && <ProgressBar document={document} />}
      {status === "error" && <FailureNotice document={document} onResumed={onChanged} />}
      {status === "review" && <p>{documents.termsReady}</p>}

      <div className="actions">
        {status === "review" && (
          <a className="button" href={documentHref(id)}>
            {documents.reviewTerms}
          </a>
        )}
        <DeleteButton document={document} onDeleted={onChanged} />
      </div>
    </li>
  );
}
