import type { DocumentDetail, FinishedDocument } from "@as-tra/bff/contract";
import { useCallback } from "react";
import GlossaryView from "../features/glossary/GlossaryView";
import TermReview from "../features/glossary/TermReview";
import MemoryView from "../features/memory/MemoryView";
import QualityView from "../features/quality/QualityView";
import OriginalView from "../features/translation/OriginalView";
import TranslationActions from "../features/translation/TranslationActions";
import TranslationView from "../features/translation/TranslationView";
import { getDocument, isActive } from "../services/documentService";
import DeleteButton from "../shared/components/DeleteButton";
import ErrorMessage from "../shared/components/ErrorMessage";
import FailureNotice from "../shared/components/FailureNotice";
import ProgressBar from "../shared/components/ProgressBar";
import { documentHref, type Section } from "../shared/hooks/useHashRoute";
import { usePolling } from "../shared/hooks/usePolling";
import "./DocumentPage.css";

const TABS: { section: Section; label: string }[] = [
  { section: "traduccion", label: "Traducción" },
  { section: "original", label: "Texto original" },
  { section: "glosario", label: "Glosario" },
  { section: "memoria", label: "Memoria de traducción" },
  { section: "calidad", label: "Calidad" },
];

interface Props {
  id: string;
  section: Section;
}

export default function DocumentPage({ id, section }: Props) {
  const load = useCallback(() => getDocument(id), [id]);
  const { data: document, error, reload } = usePolling(load, isActive);
  const exists = document && error?.status !== 404;

  return (
    <>
      <p>
        <a href="#/">← Todos los textos</a>
      </p>
      {error && <ErrorMessage text={error.message} />}
      {exists && (
        <>
          <div className="title">
            <h1>{document.filename}</h1>
            <div className="actions">
              {document.status === "done" && <TranslationActions id={id} />}
              <DeleteButton
                document={document}
                onDeleted={() => {
                  window.location.hash = "#/";
                }}
              />
            </div>
          </div>
          <DocumentContent document={document} section={section} onChanged={reload} />
        </>
      )}
    </>
  );
}

interface ContentProps {
  document: DocumentDetail;
  section: Section;
  onChanged: () => void;
}

function DocumentContent({ document, section, onChanged }: ContentProps) {
  switch (document.status) {
    case "queued":
    case "running":
      return <ProgressBar document={document} />;
    case "error":
      return <FailureNotice document={document} onResumed={onChanged} />;
    case "review":
      return <TermReview document={document} onStarted={onChanged} />;
    case "done":
      return (
        <>
          <nav className="tabs" aria-label="Secciones del texto">
            {TABS.map((tab) => (
              <a
                key={tab.section}
                href={documentHref(document.id, tab.section)}
                aria-current={tab.section === section ? "page" : undefined}
              >
                {tab.label}
              </a>
            ))}
          </nav>
          <SectionView document={document} section={section} onChanged={onChanged} />
        </>
      );
  }
}

function SectionView({
  document,
  section,
  onChanged,
}: ContentProps & { document: FinishedDocument }) {
  switch (section) {
    case "traduccion":
      return <TranslationView translations={document.translations} />;
    case "original":
      return <OriginalView translations={document.translations} />;
    case "glosario":
      return <GlossaryView glossary={document.glossary} />;
    case "memoria":
      return <MemoryView translations={document.translations} />;
    case "calidad":
      return <QualityView document={document} onAnalysisStarted={onChanged} />;
  }
}
