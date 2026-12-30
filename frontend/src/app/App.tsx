import aboutHtml from "../content/about.html?raw";
import nlpHtml from "../content/nlp.html?raw";
import ContentPage from "../pages/ContentPage";
import DocumentPage from "../pages/DocumentPage";
import HomePage from "../pages/HomePage";
import { type Route, useHashRoute } from "../shared/hooks/useHashRoute";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import SiteMenu from "./SiteMenu";
import "./site.css";

/** The keys create a new page each time, instead of reusing the state of the previous one. */
function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "document":
      return <DocumentPage key={route.id} id={route.id} section={route.section} />;
    case "about":
      return <ContentPage key="about" html={aboutHtml} anchor={route.anchor} />;
    case "nlp":
      return <ContentPage key="nlp" html={nlpHtml} anchor={route.anchor} />;
  }
}

export default function App() {
  const route = useHashRoute();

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
