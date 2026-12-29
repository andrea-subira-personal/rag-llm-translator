import { documentUrl } from "./documentService";

// The server generates these files when the browser opens the link

export const wordUrl = (id: string) => `${documentUrl(id)}/files/word`;
export const reviewSheetUrl = (id: string) => `${documentUrl(id)}/files/review`;
export const printUrl = (id: string) => `${documentUrl(id)}/print`;
