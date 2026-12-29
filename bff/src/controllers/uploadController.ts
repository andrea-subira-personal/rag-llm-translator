import type { Context } from "hono";
import type { TranslationApi } from "../clients/translationApi.ts";

export function createUploadController(api: TranslationApi) {
  return {
    create: (c: Context) =>
      api.send("/documents", "POST", c.req.raw.body, c.req.header("content-type")),
  };
}
