import { type Language, LANGUAGES, useLanguage } from "../../i18n/language";
import "./roundButton.css";

/** Each language is named in itself, so that someone who does not read the current one finds it. */
const LABELS: Record<Language, string> = {
  es: "Ver en español",
  en: "View in English",
  ja: "日本語で表示",
};

/** One button for each language you can change to. */
export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return LANGUAGES.filter((option) => option !== language).map((option) => (
    <button
      key={option}
      className="round-button"
      lang={option}
      aria-label={LABELS[option]}
      title={LABELS[option]}
      onClick={() => setLanguage(option)}
    >
      {option.toUpperCase()}
    </button>
  ));
}
