import type { DocumentSummary, TermReviewRequest } from "@as-tra/bff/contract";
import { documentUrl } from "./documentService";
import { request } from "./httpClient";

/** Fixed terms and their translation, e.g. { 軸受: "rodamiento" } */
export type FixedTerms = TermReviewRequest["terms"];

function sendTerms(id: string, body: TermReviewRequest): Promise<DocumentSummary> {
  return request(`${documentUrl(id)}/terms`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const saveTerms = (id: string, terms: FixedTerms) => sendTerms(id, { terms, start: false });

export const translateWithTerms = (id: string, terms: FixedTerms) =>
  sendTerms(id, { terms, start: true });
