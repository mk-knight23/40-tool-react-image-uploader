import { APICallError } from "ai";

/** Stable error codes shared with the client (see client.ts). */
export type AiErrorCode =
  | "invalid_input"
  | "ai_unavailable"
  | "rate_limited"
  | "quota_exceeded"
  | "cancelled"
  | "upstream_error"
  | "not_found";

export interface AiErrorBody {
  error: { code: AiErrorCode; message: string };
}

const STATUS: Record<AiErrorCode, number> = {
  invalid_input: 400,
  ai_unavailable: 503,
  rate_limited: 429,
  quota_exceeded: 429,
  cancelled: 499,
  upstream_error: 502,
  not_found: 404,
};

/** Build a JSON error response with a safe, user-facing message. */
export function aiError(
  code: AiErrorCode,
  message: string,
  headers?: Record<string, string>,
): Response {
  const body: AiErrorBody = { error: { code, message } };
  return Response.json(body, { status: STATUS[code], headers });
}

/** True for an aborted request (client cancelled or disconnected). */
export function isAbortError(error: unknown): boolean {
  if (error instanceof DOMException && error.name === "AbortError") return true;
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

/**
 * Map an upstream/provider error to a safe response. We never forward raw
 * provider text (it can leak keys, prompts, or internal URLs); auth/credit
 * failures become `ai_unavailable`, everything else `upstream_error`.
 */
export function mapUpstreamError(error: unknown): Response {
  if (APICallError.isInstance(error)) {
    const status = error.statusCode ?? 0;
    if (status === 401 || status === 403) {
      return aiError(
        "ai_unavailable",
        "The AI gateway rejected the request. Check the gateway key or your own key in Settings.",
      );
    }
    if (status === 429) {
      return aiError("rate_limited", "The AI gateway is rate limiting. Please retry shortly.");
    }
    return aiError("upstream_error", "The AI service could not complete this request.");
  }
  return aiError("upstream_error", "Something went wrong generating the result.");
}
