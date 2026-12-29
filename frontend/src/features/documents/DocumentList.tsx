import type { DocumentSummary } from "@as-tra/bff/contract";
import DocumentCard from "./DocumentCard";
import "./documents.css";

interface Props {
  documents: DocumentSummary[];
  onChanged: () => void;
}

export default function DocumentList({ documents, onChanged }: Props) {
  return (
    <section>
      <h2>Textos procesados</h2>
      <ul className="cards">
        {documents.map((document) => (
          <DocumentCard key={document.id} document={document} onChanged={onChanged} />
        ))}
      </ul>
    </section>
  );
}
