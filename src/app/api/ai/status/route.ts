import { isAiConfigured } from "@/lib/ai/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lightweight probe so the client can show an honest state up front: is the
 * server able to reach the gateway on its own (env key or Vercel OIDC)? A user
 * with their own key (BYOK) can still use AI even when this is false — the
 * client accounts for that separately.
 */
export function GET(): Response {
  return Response.json({ configured: isAiConfigured() });
}
