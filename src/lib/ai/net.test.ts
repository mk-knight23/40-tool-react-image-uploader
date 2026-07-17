import { describe, it, expect } from "vitest";
import { clientIp } from "./net";

function requestWith(headers: Record<string, string>): Request {
  return new Request("https://visualvault.mkazi.live/api/ai/alt-text", { headers });
}

describe("clientIp", () => {
  it("uses the first entry of x-forwarded-for", () => {
    expect(clientIp(requestWith({ "x-forwarded-for": "203.0.113.5, 70.41.3.18" }))).toBe(
      "203.0.113.5",
    );
  });

  it("falls back to x-real-ip when there is no forwarded header", () => {
    expect(clientIp(requestWith({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
  });

  it("returns 'unknown' when no client-ip headers are present", () => {
    expect(clientIp(requestWith({}))).toBe("unknown");
  });
});
