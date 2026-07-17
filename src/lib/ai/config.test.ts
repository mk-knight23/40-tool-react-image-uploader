import { describe, it, expect, afterEach, vi } from "vitest";
import { isAiConfigured } from "./config";

describe("isAiConfigured", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is true when the caller supplies a BYOK key, regardless of env", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    expect(isAiConfigured("user-supplied-key")).toBe(true);
  });

  it("is true when a gateway API key is present in the environment", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "gw-key");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    expect(isAiConfigured()).toBe(true);
  });

  it("is true when a Vercel OIDC token is injected", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "oidc-token");
    expect(isAiConfigured()).toBe(true);
  });

  it("is false with no key and no token", () => {
    vi.stubEnv("AI_GATEWAY_API_KEY", "");
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    expect(isAiConfigured()).toBe(false);
    expect(isAiConfigured(null)).toBe(false);
  });
});
