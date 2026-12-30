import { useTexts } from "../../i18n/language";
import { useTheme } from "../hooks/useTheme";
import "./roundButton.css";

const SUN = (
  <>
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
  </>
);
const MOON = <path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7Z" />;

/** The icon is the theme you change to: the moon during the day and the sun at night. */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { site } = useTexts();

  const label = theme === "dark" ? site.dayTheme : site.nightTheme;

  return (
    <button className="round-button" onClick={toggleTheme} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {theme === "dark" ? SUN : MOON}
      </svg>
    </button>
  );
}
