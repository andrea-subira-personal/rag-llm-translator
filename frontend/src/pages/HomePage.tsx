import type { DocumentSummary } from "@as-tra/bff/contract";
import DocumentList from "../features/documents/DocumentList";
import UploadForm from "../features/upload/UploadForm";
import { isActive, listDocuments } from "../services/documentService";
import ErrorMessage from "../shared/components/ErrorMessage";
import { usePolling } from "../shared/hooks/usePolling";

const anyActive = (documents: DocumentSummary[]) => documents.some(isActive);

export default function HomePage() {
  const { data: documents, error, reload } = usePolling(listDocuments, anyActive);

  return (
    <>
      {error && <ErrorMessage text={error.message} />}
      <UploadForm onUploaded={reload} />
      {documents && documents.length > 0 && (
        <DocumentList documents={documents} onChanged={reload} />
      )}
    </>
  );
}
