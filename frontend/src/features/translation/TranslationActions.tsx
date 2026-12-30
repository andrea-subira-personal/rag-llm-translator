import { useTexts } from "../../i18n/language";
import { printUrl, reviewSheetUrl, wordUrl } from "../../services/exportService";

export default function TranslationActions({ id }: { id: string }) {
  const { actions } = useTexts();

  return (
    <>
      <a className="button" href={wordUrl(id)}>
        {actions.word}
      </a>
      <a className="button secondary" href={reviewSheetUrl(id)}>
        {actions.reviewSheet}
      </a>
      <a className="button secondary" href={printUrl(id)} target="_blank" rel="noreferrer">
        {actions.print}
      </a>
    </>
  );
}
