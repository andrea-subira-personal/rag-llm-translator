import { describe, expect, it, vi } from "vitest";
import { deleteDocument, listDocuments } from "./documentService";
import { uploadDocument } from "./uploadService";

function mockFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("services", () => {
  it("sends the file and the review option as a form", async () => {
    const fetchMock = mockFetch(Response.json({ id: "a" }, { status: 202 }));
    const file = new File(["点検"], "manual.txt");

    await uploadDocument(file, false);

    const [url, options] = fetchMock.mock.calls[0]!;
    const form = options?.body as FormData;
    expect(url).toBe("/api/documents");
    expect((form.get("file") as File).name).toBe("manual.txt");
    expect(form.get("review_terms")).toBe("false");
  });

  it("accepts an answer without a body", async () => {
    mockFetch(new Response(null, { status: 204 }));
    await expect(deleteDocument("a")).resolves.not.toThrow();
  });

  it("shows the message of the API when it refuses a request", async () => {
    mockFetch(Response.json({ detail: "Formato no admitido." }, { status: 415 }));
    await expect(listDocuments()).rejects.toMatchObject({
      message: "Formato no admitido.",
      status: 415,
    });
  });

  it("gives a readable message if the answer is not JSON or there is no connection", async () => {
    mockFetch(new Response("<html>", { status: 502 }));
    await expect(listDocuments()).rejects.toThrow("El servidor no responde correctamente.");

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(listDocuments()).rejects.toThrow("No hay conexión con el servidor.");
  });
});
