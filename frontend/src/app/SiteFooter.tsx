export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-width">
        <p>© {new Date().getFullYear()} Andrea Subirá · Código con licencia MIT</p>
        <p>
          <a href="https://github.com/andrea-subira-personal">GitHub</a>
          <a href="https://www.linkedin.com/in/andreasubira">LinkedIn</a>
        </p>
      </div>
    </footer>
  );
}
