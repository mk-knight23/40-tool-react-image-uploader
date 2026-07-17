import { describe, it, expect } from "vitest";
import { APICallError } from "ai";
import { aiError, isAbortError, mapUpstreamError } from "./errors";

describe("aiError", () => {
  it("maps each error code to the right HTTP status", async () => {
    expect(aiError("invalid_input", "bad").status).toBe(400);
    expect(aiError("ai_unavailable", "no key").status).toBe(503);
    expect(aiError("rate_limited", "slow down").status).toBe(429);
    expect(aiError("quota_exceeded", "done").status).toBe(429);
    expect(aiError("upstream_error", "boom").status).toBe(502);
    expect(aiError("not_found", "missing").status).toBe(404);
  });

  it("returns the code and message in a JSON body", async () => {
    const res = aiError("invalid_input", "Expected a base64 image data URL");
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe("invalid_input");
    expect(body.error.message).toBe("Expected a base64 image data URL");
  });

  it("passes through extra headers", () => {
    const res = aiError("rate_limited", "slow", { "retry-after": "5" });
    expect(res.headers.get("retry-after")).toBe("5");
  });
});

describe("isAbortError", () => {
  it("is true for an AbortError DOMException", () => {
    expect(isAbortError(new DOMException("aborted", "AbortError"))).toBe(true);
  });

  it("is true for an Error named AbortError or TimeoutError", () => {
    const err = new Error("timed out");
    err.name = "TimeoutError";
    expect(isAbortError(err)).toBe(true);
  });

  it("is false for an ordinary error", () => {
    expect(isAbortError(new Error("nope"))).toBe(false);
    expect(isAbortError("string")).toBe(false);
  });
});

describe("mapUpstreamError", () => {
  it("treats an upstream 401 as ai_unavailable (never leaks provider text)", async () => {
    const err = new APICallError({
      message: "Invalid API key sk-secret-leak",
      url: "https://ai-gateway.vercel.sh/v1",
      requestBodyValues: {},
      statusCode: 401,
    });
    const res = mapUpstreamError(err);
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe("ai_unavailable");
    expect(body.error.message).not.toContain("sk-secret-leak");
  });

  it("maps an upstream 429 to rate_limited", () => {
    const err = new APICallError({
      message: "Too many requests",
      url: "https://ai-gateway.vercel.sh/v1",
      requestBodyValues: {},
      statusCode: 429,
    });
    expect(mapUpstreamError(err).status).toBe(429);
  });

  it("falls back to upstream_error for an unknown error", () => {
    expect(mapUpstreamError(new Error("weird")).status).toBe(502);
  });
});
