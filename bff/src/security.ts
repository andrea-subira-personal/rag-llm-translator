import type { MiddlewareHandler } from "hono";

/**
 * Refuse requests started by other web pages open in the same browser.
 *
 * The host stops a page that makes its own domain point to this computer. The origin stops a page
 * that sends a form or a request to localhost.
 */
export function onlyFromThisSite(allowedHosts: string[]): MiddlewareHandler {
  return async (c, next) => {
    const url = new URL(c.req.url);
    const origin = c.req.header("origin");
    const sameSite =
      origin === undefined || (URL.canParse(origin) && new URL(origin).host === url.host);
    if (!allowedHosts.includes(url.hostname) || !sameSite) {
      return c.json({ detail: "Petición no permitida." }, 403);
    }
    await next();
  };
}
