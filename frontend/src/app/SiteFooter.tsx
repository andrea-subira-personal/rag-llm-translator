import { useTexts } from "../i18n/language";

export default function SiteFooter() {
  const { site } = useTexts();

  return (
    <footer className="site-footer">
      <div className="site-width">
        <p>
          © {new Date().getFullYear()} Andrea Subirá · {site.license}
        </p>
        <p>
          <a href="https://github.com/andrea-subira-personal">GitHub</a>
          <a href="https://www.linkedin.com/in/andreasubira">LinkedIn</a>
        </p>
      </div>
    </footer>
  );
}
