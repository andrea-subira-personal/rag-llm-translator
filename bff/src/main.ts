import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { createApp } from "./app.ts";
import { TranslationApi } from "./clients/translationApi.ts";
import { config } from "./config.ts";

const app = createApp(new TranslationApi(config.apiUrl, config.apiKey), config.allowedHosts);
app.use(serveStatic({ root: config.uiFolder }));

serve({ fetch: app.fetch, port: config.port, hostname: "127.0.0.1" }, () => {
  console.log(`Aplicación disponible en http://localhost:${config.port}`);
});
