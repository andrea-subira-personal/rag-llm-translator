import type { DocumentSummary } from "@as-tra/bff/contract";
import { request } from "./httpClient";

export const ACCEPTED_FORMATS = ".pdf,.docx,.xlsx,.txt";

export function uploadDocument(file: File, reviewTerms: boolean): Promise<DocumentSummary> {
  const form = new FormData();
  form.append("file", file);
  form.append("review_terms", String(reviewTerms));
  return request("/api/documents", { method: "POST", body: form });
}
