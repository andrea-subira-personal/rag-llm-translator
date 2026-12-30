import { useEffect, useState } from "react";

export type Section = "traduccion" | "original" | "glosario" | "memoria" | "calidad";

const SECTIONS: string[] = [
  "traduccion",
  "original",
  "glosario",
  "memoria",
  "calidad",
] satisfies Section[];

export type Route =
  | { page: "home" }
  | { page: "document"; id: string; section: Section }
  | { page: "about" | "nlp"; anchor: string };

export const documentHref = (id: string, section: Section = "traduccion") =>
  `#/textos/${id}/${section}`;

/**
 * "#/textos/<id>/<section>" opens a document, and "#/about" or "#/nlp/<anchor>" a page of the
 * site. Anything else is the home page.
 */
function readRoute(): Route {
  const [, page, first = "", second = ""] = window.location.hash.split("/");
  if (page === "about" || page === "nlp") return { page, anchor: first };
  if (page !== "textos" || !first) return { page: "home" };
  const section = SECTIONS.includes(second) ? (second as Section) : "traduccion";
  return { page: "document", id: first, section };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  return route;
}
