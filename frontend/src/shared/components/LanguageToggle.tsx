import { useLanguage } from "../../i18n/language";
import "./roundButton.css";

/** Each language is named in itself, so that someone who does not read the current one finds it. */
export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const next = language === "es" ? "en" : "es";
  const label = next === "en" ? "View in English" : "Ver en español";

  return (
    <button
      className="round-button"
      lang={next}
      aria-label={label}
      title={label}
      onClick={() => setLanguage(next)}
    >
      {next.toUpperCase()}
    </button>
  );
}
