import { useTexts } from "../i18n/language";
import { FILE_INPUT_ID } from "../features/upload/DropZone";
import LanguageToggle from "../shared/components/LanguageToggle";
import ThemeToggle from "../shared/components/ThemeToggle";
import LighthouseScene from "./LighthouseScene";

/**
 * The banner is only open on the home page. On the others it is still there, folded, so that CSS
 * can animate its height when the page changes.
 */
export default function SiteHeader({ open }: { open: boolean }) {
  const { site } = useTexts();

  return (
    <header className={open ? "site-header open" : "site-header"}>
      <LighthouseScene />
      <div className="site-width site-bar">
        <a className="brand" href="#/">
          AS-TRA
        </a>
        <div className="round-buttons">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
      <div className="hero" inert={!open} aria-hidden={!open}>
        <div className="hero-clip">
          <div className="site-width hero-text">
            <h1>{site.title}</h1>
            <p>{site.summary}</p>
            <button
              className="call-to-action"
              onClick={() => document.getElementById(FILE_INPUT_ID)?.click()}
            >
              {site.upload}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
