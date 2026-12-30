import { useTexts } from "../i18n/language";
import type { Route } from "../shared/hooks/useHashRoute";

const LINKS: { page: Route["page"]; href: string; label: string }[] = [
  { page: "home", href: "#/", label: "Home" },
  { page: "about", href: "#/about", label: "About Us" },
  { page: "nlp", href: "#/nlp", label: "NLP-related considerations" },
];

export default function SiteMenu({ current }: { current: Route["page"] }) {
  const { site } = useTexts();

  return (
    <nav className="site-menu" aria-label={site.menu}>
      <div className="site-width">
        {LINKS.map(({ page, href, label }) => (
          <a key={page} href={href} lang="en" aria-current={page === current ? "page" : undefined}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
