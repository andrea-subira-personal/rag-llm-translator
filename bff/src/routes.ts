import { Hono } from "hono";
import type { TranslationApi } from "./clients/translationApi.ts";
import { createDocumentController } from "./controllers/documentController.ts";
import { createExportController } from "./controllers/exportController.ts";
import { createGlossaryController } from "./controllers/glossaryController.ts";
import { createQualityController } from "./controllers/qualityController.ts";
import { createUploadController } from "./controllers/uploadController.ts";

// Only this format is accepted, so an address cannot be altered to reach other routes of the API
const DOCUMENT = "/documents/:id{[0-9a-f]{32}}";

/** Every address the browser can use. What is not listed here is not reachable. */
export function createRoutes(api: TranslationApi) {
  const documents = createDocumentController(api);
  const uploads = createUploadController(api);
  const glossary = createGlossaryController(api);
  const quality = createQualityController(api);
  const exports = createExportController(api);

  return new Hono()
    .get("/documents", documents.list)
    .post("/documents", uploads.create)
    .get(DOCUMENT, documents.read)
    .delete(DOCUMENT, documents.remove)
    .post(`${DOCUMENT}/resume`, documents.resume)
    .put(`${DOCUMENT}/terms`, glossary.review)
    .get(`${DOCUMENT}/report`, quality.report)
    .get(`${DOCUMENT}/files/:kind{word|review}`, exports.download)
    .get(`${DOCUMENT}/print`, exports.print);
}
