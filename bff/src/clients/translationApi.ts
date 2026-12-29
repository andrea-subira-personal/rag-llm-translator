/** The only place that calls the internal API. */

export class ApiUnavailable extends Error {}

/** Headers of the API that also interest the browser. */
const FORWARDED = ["content-type", "content-disposition"];

export class TranslationApi {
  readonly #url: string;
  readonly #key: string;

  constructor(url: string, key: string) {
    this.#url = url;
    this.#key = key;
  }

  /**
   * Call the API and return its answer, ready to be sent to the browser.
   *
   * Only the content type of the original request is passed on: the browser can send any header,
   * and the API must not trust them.
   */
  async send(
    path: string,
    method = "GET",
    body?: ReadableStream | string | null,
    contentType?: string,
  ) {
    const headers = new Headers({ "X-Internal-Key": this.#key });
    if (contentType) headers.set("Content-Type", contentType);

    let response: Response;
    try {
      // "duplex" allows sending an upload while it is being received, without keeping it in memory
      const options = { method, headers, body, duplex: "half" };
      response = await fetch(this.#url + path, options as RequestInit);
    } catch (cause) {
      throw new ApiUnavailable("The API cannot be reached", { cause });
    }
    if (response.status === 401) throw new ApiUnavailable("The API refuses the internal key");

    const forwarded = new Headers();
    for (const name of FORWARDED) {
      const value = response.headers.get(name);
      if (value) forwarded.set(name, value);
    }
    return new Response(response.body, { status: response.status, headers: forwarded });
  }
}
