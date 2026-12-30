import type { FinishedDocument } from "@as-tra/bff/contract";
import { useCallback, useState } from "react";
import { useTexts } from "../../i18n/language";
import { resumeDocument } from "../../services/documentService";
import { errorMessage } from "../../services/httpClient";
import { getReport } from "../../services/qualityService";
import ErrorMessage from "../../shared/components/ErrorMessage";
import { usePolling } from "../../shared/hooks/usePolling";
import ConsistencyTable from "./ConsistencyTable";
import SegmentsToReview from "./SegmentsToReview";
import TermResults from "./TermResults";
import "./quality.css";

const never = () => false; // the report does not change by itself

interface Props {
  document: FinishedDocument;
  onAnalysisStarted: () => void;
}

export default function QualityView({ document, onAnalysisStarted }: Props) {
  const { quality, loading } = useTexts();

  const load = useCallback(() => getReport(document.id), [document.id]);
  const { data: report, error } = usePolling(load, never);
  const [startError, setStartError] = useState("");

  async function analyse() {
    try {
      await resumeDocument(document.id);
      onAnalysisStarted();
    } catch (cause) {
      setStartError(errorMessage(cause));
    }
  }

  if (error) return <ErrorMessage text={error.message} />;
  if (!report) return <p className="muted">{loading}</p>;

  return (
    <div className="quality">
      <p className="muted">{quality.summary}</p>
      <SegmentsToReview segments={report.segments} />
      <TermResults results={report.terms} />
      {report.consistency ? (
        <ConsistencyTable consistency={report.consistency} />
      ) : (
        <section>
          <h3>{quality.variants}</h3>
          <p className="muted">{quality.notAnalysed}</p>
          <button onClick={analyse}>{quality.analyse}</button>
          {startError && <ErrorMessage text={startError} />}
        </section>
      )}
    </div>
  );
}
