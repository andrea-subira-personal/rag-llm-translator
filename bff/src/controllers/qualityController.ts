import type { Context } from "hono";
import type { TranslationApi } from "../clients/translationApi.ts";
import type { FinishedDocument, QualityReport } from "../contract.ts";
import { toQualityView } from "../views/qualityView.ts";

export function createQualityController(api: TranslationApi) {
  return {
    /** Join two answers of the API, so that the screen receives the report ready to show. */
    async report(c: Context): Promise<Response> {
      const path = `/documents/${c.req.param("id")}`;
      // One after the other: if there is no report yet, the document is not needed
      const report = await api.send(`${path}/report`);
      if (!report.ok) return report;
      const document = await api.send(path);
      if (!document.ok) return document;

      const { translations } = (await document.json()) as FinishedDocument;
      return c.json(toQualityView((await report.json()) as QualityReport, translations));
    },
  };
}
