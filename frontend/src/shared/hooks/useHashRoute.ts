import { useEffect, useState } from "react";

export type Section = "traduccion" | "original" | "glosario" | "memoria" | "calidad";

const SECTIONS: string[] = [
  "traduccion",
  "original",
  "glosario",
  "memoria",
  "calidad",
] satisfies Section[];

interface DocumentRoute {
  id: string;
  section: Section;
}

export const documentHref = (id: string, section: Section = "traduccion") =>
  `#/textos/${id}/${section}`;

/** "#/textos/<id>/<section>" opens a document. Anything else is the home page. */
function readRoute(): DocumentRoute | null {
  const [, page, id, section = ""] = window.location.hash.split("/");
  if (page !== "textos" || !id) return null;
  return { id, section: SECTIONS.includes(section) ? (section as Section) : "traduccion" };
}

export function useHashRoute(): DocumentRoute | null {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return route;
}
