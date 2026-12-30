import DocumentPage from "../pages/DocumentPage";
import HomePage from "../pages/HomePage";
import ThemeToggle from "../shared/components/ThemeToggle";
import { useHashRoute } from "../shared/hooks/useHashRoute";

export default function App() {
  const route = useHashRoute();

  return (
    <main>
      <header>
        <div>
          <h1>
            <a href="#/">AS-TRA</a>
          </h1>
          <p>Sube tus documentos en japonés y tradúcelos al español.</p>
        </div>
        <ThemeToggle />
      </header>
      {/* The key creates a new page for each document, instead of reusing the previous state */}
      {route ? <DocumentPage key={route.id} id={route.id} section={route.section} /> : <HomePage />}
    </main>
  );
}
