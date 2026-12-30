import { useEffect } from "react";
import "./ContentPage.css";

interface Props {
  /** One of the files in src/content. It is part of the project, never text from a user. */
  html: string;
  /** Section to show, from addresses such as "#/nlp/evaluar". */
  anchor: string;
}

export default function ContentPage({ html, anchor }: Props) {
  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [anchor]);

  return <article className="content" dangerouslySetInnerHTML={{ __html: html }} />;
}
