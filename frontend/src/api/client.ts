import type { ApiError } from "@/types";

const BASE_URL = "/api/v1";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const { headers: customHeaders, body, ...restOptions } = options ?? {};

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...restOptions,
      body,
      headers: {
        ...(body != null && typeof body === "string" ? { "Content-Type": "application/json" } : {}),
        ...customHeaders,
      },
    });
  } catch (err) {
    throw {
      error: err instanceof Error ? err.message : "Network request failed",
      statusCode: 0,
    } satisfies ApiError;
  }

  if (!response.ok) {
    let body: Partial<ApiError> = {};
    try {
      body = await response.json();
    } catch {
      // response body may not be JSON
    }
    throw {
      error: body.error ?? "Unknown error",
      statusCode: body.statusCode ?? response.status,
    } satisfies ApiError;
  }

  // 204 No Content — DELETE returns this; no body to parse
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
