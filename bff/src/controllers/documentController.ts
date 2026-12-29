import type { Context } from "hono";
import type { TranslationApi } from "../clients/translationApi.ts";

export function createDocumentController(api: TranslationApi) {
  return {
    list: () => api.send("/documents"),
    read: (c: Context) => api.send(`/documents/${c.req.param("id")}`),
    remove: (c: Context) => api.send(`/documents/${c.req.param("id")}`, "DELETE"),
    resume: (c: Context) => api.send(`/documents/${c.req.param("id")}/resume`, "POST"),
  };
}
