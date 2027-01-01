import { useLayoutEffect } from "react";
import aboutEn from "../content/en/about.html?raw";
import nlpEn from "../content/en/nlp.html?raw";
import aboutEs from "../content/es/about.html?raw";
import nlpEs from "../content/es/nlp.html?raw";
import aboutJa from "../content/ja/about.html?raw";
import nlpJa from "../content/ja/nlp.html?raw";
import { useLanguage, useTexts } from "../i18n/language";
import LanguageProvider from "../i18n/LanguageProvider";
import ContentPage from "../pages/ContentPage";
import DocumentPage from "../pages/DocumentPage";
import HomePage from "../pages/HomePage";
import { type Route, useHashRoute } from "../shared/hooks/useHashRoute";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import SiteMenu from "./SiteMenu";
import "./site.css";

const CONTENT = {
  es: { about: aboutEs, nlp: nlpEs },
  en: { about: aboutEn, nlp: nlpEn },
  ja: { about: aboutJa, nlp: nlpJa },
};

/** The keys create a new page each time, instead of reusing the state of the previous one. */
function Page({ route }: { route: Route }) {
  const { language } = useLanguage();

  switch (route.page) {
    case "home":
      return <HomePage />;
    case "document":
      return <DocumentPage key={route.id} id={route.id} section={route.section} />;
    case "about":
    case "nlp":
      return (
        <ContentPage key={route.page} html={CONTENT[language][route.page]} anchor={route.anchor} />
      );
  }
}

function Site() {
  const route = useHashRoute();
  const { language } = useLanguage();
  const { siteTitle } = useTexts();

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.title = siteTitle;
  }, [language, siteTitle]);

  return (
    <>
      <SiteHeader open={route.page === "home"} />
      <SiteMenu current={route.page} />
      <main>
        <Page route={route} />
      </main>
      <SiteFooter />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Site />
    </LanguageProvider>
  );
}
