import type { DocumentDetail, DocumentSummary } from "@as-tra/bff/contract";
import { request } from "./httpClient";

const BASE_URL = "/api/documents";

export const documentUrl = (id: string) => `${BASE_URL}/${id}`;

export function listDocuments(): Promise<DocumentSummary[]> {
  return request(BASE_URL);
}

export function getDocument(id: string): Promise<DocumentDetail> {
  return request(documentUrl(id));
}

export function deleteDocument(id: string): Promise<void> {
  return request(documentUrl(id), { method: "DELETE" });
}

/** Continue a document that failed, or run the steps it is missing. */
export function resumeDocument(id: string): Promise<DocumentSummary> {
  return request(`${documentUrl(id)}/resume`, { method: "POST" });
}

export function isActive(document: { status: DocumentSummary["status"] }): boolean {
  return document.status === "queued" || document.status === "running";
}
