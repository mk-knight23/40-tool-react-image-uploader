/**
 * Best-effort client IP for rate limiting / quota keys. Behind a proxy or CDN
 * this reads the forwarded headers; it is used only as a throttling key, never
 * logged or persisted, so spoofing degrades to sharing a bucket, not a security
 * bypass of anything sensitive.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
