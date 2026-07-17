import { createGateway, type LanguageModel } from "ai";

/**
 * Resolve a gateway model for a request.
 *
 * - No BYOK key: return the model id string. The AI SDK routes bare strings
 *   through the default AI Gateway, authenticating via `AI_GATEWAY_API_KEY` or
 *   Vercel OIDC (STANDARDS §10).
 * - BYOK key present: build a one-off gateway provider whose `apiKey` is the
 *   caller's key. The key is used only to construct this request's provider and
 *   is never logged or persisted (STANDARDS §10 BYOK rule).
 */
export function resolveModel(modelId: string, byokKey?: string): LanguageModel {
  if (byokKey) {
    return createGateway({ apiKey: byokKey }).languageModel(modelId);
  }
  return modelId;
}
