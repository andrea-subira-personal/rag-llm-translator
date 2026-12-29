import { Hono } from "hono";
import { ApiUnavailable, type TranslationApi } from "./clients/translationApi.ts";
import { createRoutes } from "./routes.ts";
import { onlyFromThisSite } from "./security.ts";

export function createApp(api: TranslationApi, allowedHosts: string[]) {
  const app = new Hono();
  app.use(onlyFromThisSite(allowedHosts));
  app.route("/api", createRoutes(api));
  app.all("/api/*", (c) => c.json({ detail: "Esta dirección no existe." }, 404));

  app.onError((error, c) => {
    if (error instanceof ApiUnavailable) {
      return c.json({ detail: "El servicio de traducción no responde." }, 502);
    }
    console.error(error);
    return c.json({ detail: "Ha ocurrido un error inesperado." }, 500);
  });
  return app;
}
