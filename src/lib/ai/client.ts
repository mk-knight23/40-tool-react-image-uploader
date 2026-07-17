/**
 * Browser-side AI client. Handles the fetch to /api/ai/*, attaches the BYOK
 * header when a local key exists, reads streamed text, and tracks a soft daily
 * usage counter for the UI. Type-only import of the error code keeps the `ai`
 * package out of the client bundle.
 */
import type { AiErrorCode } from "./errors";
import type { AiCapabilityId } from "./catalog";
import { CLIENT_DAILY_QUOTA } from "./catalog";
import { getByokKey } from "./byok-store";

export class AiRequestError extends Error {
  code: AiErrorCode;
  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.name = "AiRequestError";
    this.code = code;
  }
}

async function buildHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const key = await getByokKey();
  if (key) headers["x-byok-key"] = key;
  return headers;
}

async function toError(response: Response): Promise<AiRequestError> {
  try {
    const body = (await response.json()) as { error?: { code?: AiErrorCode; message?: string } };
    if (body.error?.code && body.error.message) {
      return new AiRequestError(body.error.code, body.error.message);
    }
  } catch {
    // fall through to a generic error
  }
  return new AiRequestError("upstream_error", "The AI request failed.");
}

/** Call an `object`-mode capability and return its typed result. */
export async function runAiObject<T>(
  capability: AiCapabilityId,
  payload: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/ai/${capability}`, {
    method: "POST",
    headers: await buildHeaders(),
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) throw await toError(response);
  const body = (await response.json()) as { data: T };
  return body.data;
}

/**
 * Call a `stream`-mode capability. `onProgress` receives the full accumulated
 * text after each chunk. Resolves with the final text.
 */
export async function runAiStream(
  capability: AiCapabilityId,
  payload: Record<string, unknown>,
  onProgress: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const response = await fetch(`/api/ai/${capability}`, {
    method: "POST",
    headers: await buildHeaders(),
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) throw await toError(response);
  if (!response.body) throw new AiRequestError("upstream_error", "No response stream.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onProgress(text);
  }
  text += decoder.decode();
  onProgress(text);

  if (text.trim().length === 0) {
    throw new AiRequestError(
      "upstream_error",
      "The AI returned no output. It may be unavailable — you can add your own key in Settings.",
    );
  }
  return text;
}

/** Is the server able to reach the gateway on its own (env key / OIDC)? */
export async function fetchAiConfigured(): Promise<boolean> {
  try {
    const response = await fetch("/api/ai/status");
    if (!response.ok) return false;
    const body = (await response.json()) as { configured?: boolean };
    return Boolean(body.configured);
  } catch {
    return false;
  }
}

/* ---------- Soft daily usage counter (client-side UI indicator) ---------- */

const QUOTA_KEY = "vv-ai-quota";

interface QuotaState {
  day: string;
  used: number;
}

export interface AiUsage {
  used: number;
  limit: number;
  remaining: number;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getAiUsage(): AiUsage {
  const limit = CLIENT_DAILY_QUOTA;
  try {
    const raw = localStorage.getItem(QUOTA_KEY);
    const state = raw ? (JSON.parse(raw) as QuotaState) : null;
    const used = state && state.day === todayKey() ? state.used : 0;
    return { used, limit, remaining: Math.max(0, limit - used) };
  } catch {
    return { used: 0, limit, remaining: limit };
  }
}

export function recordAiUse(): AiUsage {
  const used = getAiUsage().used + 1;
  try {
    localStorage.setItem(QUOTA_KEY, JSON.stringify({ day: todayKey(), used } satisfies QuotaState));
  } catch {
    // Storage unavailable — usage counting is best-effort for this session.
  }
  return { used, limit: CLIENT_DAILY_QUOTA, remaining: Math.max(0, CLIENT_DAILY_QUOTA - used) };
}
