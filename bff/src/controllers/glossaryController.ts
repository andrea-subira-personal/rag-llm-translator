import type { Context } from "hono";
import type { TranslationApi } from "../clients/translationApi.ts";

export function createGlossaryController(api: TranslationApi) {
  return {
    review: async (c: Context) =>
      api.send(
        `/documents/${c.req.param("id")}/terms`,
        "PUT",
        await c.req.text(),
        c.req.header("content-type"),
      ),
  };
}
