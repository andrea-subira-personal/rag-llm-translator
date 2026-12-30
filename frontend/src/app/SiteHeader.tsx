import { FILE_INPUT_ID } from "../features/upload/DropZone";
import ThemeToggle from "../shared/components/ThemeToggle";
import LighthouseScene from "./LighthouseScene";

/**
 * The banner is only open on the home page. On the others it is still there, folded, so that CSS
 * can animate its height when the page changes.
 */
export default function SiteHeader({ open }: { open: boolean }) {
  return (
    <header className={open ? "site-header open" : "site-header"}>
      <LighthouseScene />
      <div className="site-width site-bar">
        <a className="brand" href="#/">
          AS-TRA
        </a>
        <ThemeToggle />
      </div>
      <div className="hero" inert={!open} aria-hidden={!open}>
        <div className="hero-clip">
          <div className="site-width hero-text">
            <h1>Del japonés técnico al español, sin salir de tu equipo</h1>
            <p>
              Traduce manuales y documentos de trabajo, comprueba cifras y términos, y te dice por
              dónde empezar a revisar.
            </p>
            <button
              className="call-to-action"
              onClick={() => document.getElementById(FILE_INPUT_ID)?.click()}
            >
              Subir un documento
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
