import { printUrl, reviewSheetUrl, wordUrl } from "../../services/exportService";

export default function TranslationActions({ id }: { id: string }) {
  return (
    <>
      <a className="button" href={wordUrl(id)}>
        Descargar Word
      </a>
      <a className="button secondary" href={reviewSheetUrl(id)}>
        Excel de revisión
      </a>
      <a className="button secondary" href={printUrl(id)} target="_blank" rel="noreferrer">
        Imprimir
      </a>
    </>
  );
}
