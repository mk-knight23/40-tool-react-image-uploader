import { streamText, generateObject, type ModelMessage } from "ai";
import { AI_MODEL, AI_MODEL_QUALITY, MAX_OUTPUT_TOKENS, isAiConfigured } from "./config";
import { CAPABILITIES, type AiCapabilityInput } from "./capabilities";
import type { AiCapabilityId } from "./catalog";
import { resolveModel } from "./gateway";
import { takeToken } from "./rate-limit";
import { consumeQuota } from "./quota";
import { clientIp } from "./net";
import { aiError, isAbortError, mapUpstreamError } from "./errors";

function isCapabilityId(value: string): value is AiCapabilityId {
  return value in CAPABILITIES;
}

/** Build the single user message: the text prompt plus the image as a file part. */
function buildMessages(prompt: string, image: string): ModelMessage[] {
  const mediaType = /^data:(image\/[a-z]+);base64,/.exec(image)?.[1] ?? "image/jpeg";
  return [
    {
      role: "user",
      content: [
        { type: "text", text: prompt },
        { type: "file", mediaType, data: image },
      ],
    },
  ];
}

/**
 * Shared handler for POST /api/ai/<capability>.
 *
 * Order (STANDARDS §8/§10): validate input → check AI is configured → rate
 * limit → quota → run. The image is sent to the gateway only here, only for a
 * request the user explicitly triggered, and is never persisted (STANDARDS §8).
 */
export async function handleAiRequest(
  request: Request,
  capabilityParam: string,
): Promise<Response> {
  if (!isCapabilityId(capabilityParam)) {
    return aiError("not_found", "Unknown AI capability.");
  }
  const capability = CAPABILITIES[capabilityParam];

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return aiError("invalid_input", "Request body must be JSON.");
  }

  const parsed = capability.schema.safeParse(body);
  if (!parsed.success) {
    return aiError("invalid_input", "The request did not match the expected shape.");
  }
  // Justified cast: zod validated the body against this capability's schema,
  // every one of which is a subset of AiCapabilityInput.
  const input = parsed.data as AiCapabilityInput;

  const byokKey = request.headers.get("x-byok-key")?.trim() || undefined;

  if (!isAiConfigured(byokKey)) {
    return aiError(
      "ai_unavailable",
      "AI is not configured on this server. Add your own key in Settings to use it.",
    );
  }

  const ip = clientIp(request);

  const rate = takeToken(ip);
  if (!rate.ok) {
    return aiError("rate_limited", "Too many requests. Please wait a moment.", {
      "Retry-After": Math.ceil(rate.retryAfterMs / 1000).toString(),
    });
  }

  const quota = consumeQuota(ip);
  if (!quota.ok) {
    return aiError(
      "quota_exceeded",
      "The daily AI limit on this server has been reached. Try again tomorrow or use your own key.",
    );
  }

  const modelId = capability.tier === "quality" ? AI_MODEL_QUALITY : AI_MODEL;
  const model = resolveModel(modelId, byokKey);
  const messages = buildMessages(capability.prompt(input), input.image);
  const quotaHeaders = { "x-ai-quota-remaining": quota.remaining.toString() };

  try {
    if (capability.mode === "stream") {
      const result = streamText({
        model,
        system: capability.system,
        messages,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        abortSignal: request.signal,
      });
      return result.toTextStreamResponse({ headers: quotaHeaders });
    }

    const { object } = await generateObject({
      model,
      system: capability.system,
      messages,
      schema: capability.outputSchema,
      abortSignal: request.signal,
    });
    return Response.json({ data: object }, { headers: quotaHeaders });
  } catch (error) {
    if (isAbortError(error)) return aiError("cancelled", "Request cancelled.");
    return mapUpstreamError(error);
  }
}
