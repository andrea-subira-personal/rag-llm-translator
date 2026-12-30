import type { DocumentSummary } from "@as-tra/bff/contract";
import { useTexts } from "../../i18n/language";
import Paginated, { type PageSizes } from "../../shared/components/Paginated";
import DocumentCard from "./DocumentCard";
import "./documents.css";

const SIZES: PageSizes = { options: [5, 10, 20], storageKey: "as-tra.textsPerPage" };

interface Props {
  documents: DocumentSummary[];
  onChanged: () => void;
}

export default function DocumentList({ documents, onChanged }: Props) {
  const texts = useTexts().documents;

  return (
    <section>
      <h2>{texts.title}</h2>
      {/* The key goes back to the first page when a new text arrives, so that it can be seen */}
      <Paginated key={documents[0]?.id} items={documents} sizes={SIZES} itemName={texts.itemName}>
        {(visible) => (
          <ul className="cards">
            {visible.map((document) => (
              <DocumentCard key={document.id} document={document} onChanged={onChanged} />
            ))}
          </ul>
        )}
      </Paginated>
    </section>
  );
}
