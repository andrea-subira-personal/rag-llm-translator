import type { Context } from "hono";
import type { TranslationApi } from "../clients/translationApi.ts";

export function createExportController(api: TranslationApi) {
  return {
    download: (c: Context) =>
      api.send(`/documents/${c.req.param("id")}/files/${c.req.param("kind")}`),
    print: (c: Context) => api.send(`/documents/${c.req.param("id")}/print`),
  };
}
