import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { TranslationApi } from "./clients/translationApi.ts";

const ID = "a".repeat(32);
const app = createApp(new TranslationApi("http://api", "secret"), ["localhost"]);
const fetchMock = vi.fn<typeof fetch>();

function call(path: string, options?: RequestInit) {
  return app.request(`http://localhost:3000/api${path}`, options);
}

function sentHeaders() {
  return new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

describe("access to the API", () => {
  it("adds the internal key and ignores the headers of the browser", async () => {
    fetchMock.mockResolvedValue(Response.json([]));
    await call("/documents", { headers: { "X-Internal-Key": "invented", "X-Other": "1" } });

    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://api/documents");
    expect(sentHeaders().get("X-Internal-Key")).toBe("secret");
    expect(sentHeaders().has("X-Other")).toBe(false);
  });

  it("does not reach addresses that are not in the routes", async () => {
    for (const path of ["/openapi.json", "/documents/..%2Fdocs", `/documents/${ID}/files/other`]) {
      expect((await call(path)).status).toBe(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses other host names and requests started by other pages", async () => {
    const otherPage = { method: "DELETE", headers: { Origin: "https://evil.example" } };
    expect((await call(`/documents/${ID}`, otherPage)).status).toBe(403);
    expect((await app.request("http://evil.example/api/documents")).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("never sends the internal key to the browser", async () => {
    const headers = { "X-Internal-Key": "secret", "Content-Type": "application/json" };
    fetchMock.mockResolvedValue(new Response("[]", { headers }));
    expect((await call("/documents")).headers.has("X-Internal-Key")).toBe(false);
  });
});

describe("answers", () => {
  it("passes on the errors of the API", async () => {
    fetchMock.mockResolvedValue(Response.json({ detail: "No existe." }, { status: 404 }));
    const response = await call(`/documents/${ID}`);
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No existe." });
  });

  it("explains that the API does not answer", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const response = await call("/documents");
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ detail: "El servicio de traducción no responde." });
  });

  it("passes on an upload and an empty answer", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ id: ID }, { status: 202 }));
    const form = new FormData();
    form.append("file", new File(["点検"], "a.txt"));
    expect((await call("/documents", { method: "POST", body: form })).status).toBe(202);
    expect(sentHeaders().get("Content-Type")).toContain("multipart/form-data; boundary=");

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect((await call(`/documents/${ID}`, { method: "DELETE" })).status).toBe(204);
  });

  it("joins the report with the texts it refers to", async () => {
    const translations = [1, 2].map((page) => ({
      segment: { text: `原文${page}`, location: `p. ${page}` },
      text: `Texto ${page}`,
    }));
    const report = {
      segments: 2,
      terms: [
        { term: "軸", meaning: "eje", origin: "texto", found: 2, respected: 1, failed: [1] },
        { term: "漏れ", meaning: "fuga", origin: "general", found: 1, respected: 1, failed: [] },
      ],
      to_review: [{ index: 1, level: "medium", reasons: ["No usa el glosario"] }],
      consistency: {
        analysed: 1,
        terms: [{ term: "力", variants: [{ text: "fuerza", segments: [0, 1] }] }],
      },
    };
    fetchMock.mockResolvedValueOnce(Response.json(report));
    fetchMock.mockResolvedValueOnce(Response.json({ translations }));

    expect(await (await call(`/documents/${ID}/report`)).json()).toEqual({
      segments: [
        {
          index: 1,
          level: "medium",
          reasons: ["No usa el glosario"],
          location: "p. 2",
          original: "原文2",
          text: "Texto 2",
        },
      ],
      terms: {
        found: 3,
        respected: 2,
        failed: [{ term: "軸", meaning: "eje", found: 2, respected: 1, locations: "p. 2" }],
      },
      consistency: {
        analysed: 1,
        terms: [{ term: "力", variants: [{ text: "fuerza", count: 2, locations: "p. 1, p. 2" }] }],
      },
    });
  });
});
