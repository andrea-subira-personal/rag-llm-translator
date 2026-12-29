/** The only place that calls fetch. Every failure becomes an ApiError with a readable message. */

export class ApiError extends Error {
  /** HTTP status, or undefined if the server could not be reached. */
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new ApiError("No hay conexión con el servidor.");
  }

  // Some answers have no body (204), and a proxy error may not be JSON
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body?.detail === "string" ? body.detail : "El servidor no responde correctamente.";
    throw new ApiError(message, response.status);
  }
  return body as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ha ocurrido un error inesperado.";
}
