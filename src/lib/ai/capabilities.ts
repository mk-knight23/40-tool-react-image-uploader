import type { z } from "zod";
import type { AiCapabilityId } from "./catalog";
import { inputSchemas, tagsOutput, filenameOutput, qualityOutput } from "./schemas";

/**
 * The validated, narrowed shape a capability prompt receives. Every input
 * schema is a subset of this (only `image` is always present). The one cast
 * from the parsed body to this type lives in the route handler and is justified
 * by the zod validation that precedes it.
 */
export interface AiCapabilityInput {
  image: string;
  context?: string;
  tone?: string;
  productName?: string;
  category?: string;
  platform?: string;
}

type Tier = "fast" | "quality";
type PromptFn = (input: AiCapabilityInput) => string;

interface StreamCapability {
  mode: "stream";
  schema: z.ZodType;
  tier: Tier;
  system: string;
  prompt: PromptFn;
}

interface ObjectCapability {
  mode: "object";
  schema: z.ZodType;
  tier: Tier;
  system: string;
  prompt: PromptFn;
  outputSchema: z.ZodType;
}

export type AiCapability = StreamCapability | ObjectCapability;

const HONESTY =
  "Only describe what is actually visible in the image. Never invent brand names, text, people's identities, measurements, prices, or facts you cannot see. If something is unclear, say so or leave it out.";

function withContext(base: string, input: AiCapabilityInput): string {
  return input.context ? `${base}\n\nExtra context from the user: ${input.context}` : base;
}

export const CAPABILITIES: Record<AiCapabilityId, AiCapability> = {
  "alt-text": {
    mode: "stream",
    schema: inputSchemas["alt-text"],
    tier: "fast",
    system: `You write alt text for images so screen-reader users understand them. ${HONESTY} Write one sentence under 125 characters. Do not start with "image of" or "a picture of". Return only the alt text.`,
    prompt: (input) => withContext("Write alt text for this image.", input),
  },

  caption: {
    mode: "stream",
    schema: inputSchemas.caption,
    tier: "fast",
    system: `You write natural, human image captions. ${HONESTY} One or two sentences. No hashtags. Avoid clichés and hype. Return only the caption.`,
    prompt: (input) =>
      withContext(
        `Write a caption for this image${input.tone ? ` in a ${input.tone} tone` : ""}.`,
        input,
      ),
  },

  tags: {
    mode: "object",
    schema: inputSchemas.tags,
    tier: "fast",
    outputSchema: tagsOutput,
    system: `You label images for a searchable media library. ${HONESTY} Prefer specific, lowercase tags over vague ones.`,
    prompt: (input) =>
      withContext("Suggest tags and broad categories for organizing this image.", input),
  },

  filename: {
    mode: "object",
    schema: inputSchemas.filename,
    tier: "fast",
    outputSchema: filenameOutput,
    system: `You name image files descriptively. ${HONESTY} Return a short kebab-case name: 2–5 lowercase ASCII words separated by hyphens, no file extension.`,
    prompt: (input) => withContext("Suggest a filename for this image.", input),
  },

  quality: {
    mode: "object",
    schema: inputSchemas.quality,
    tier: "quality",
    outputSchema: qualityOutput,
    system: `You assess photo quality honestly for someone deciding whether an image is usable. ${HONESTY} Judge sharpness/blur, exposure, and framing. Be direct; do not flatter.`,
    prompt: () => "Assess the technical quality of this image.",
  },

  marketplace: {
    mode: "stream",
    schema: inputSchemas.marketplace,
    tier: "quality",
    system: `You write honest product descriptions for online marketplace listings from a product photo. ${HONESTY} Describe visible materials, colours, condition cues, and notable features. Do not state dimensions or claims you cannot verify from the photo. Two short paragraphs at most. Return only the description.`,
    prompt: (input) => {
      const bits = [
        input.productName ? `Product name: ${input.productName}.` : "",
        input.category ? `Category: ${input.category}.` : "",
      ]
        .filter(Boolean)
        .join(" ");
      return withContext(
        `Write a marketplace listing description for the item in this photo.${bits ? ` ${bits}` : ""}`,
        input,
      );
    },
  },

  social: {
    mode: "stream",
    schema: inputSchemas.social,
    tier: "fast",
    system: `You write short social media captions. ${HONESTY} Match the platform's usual tone and length. End with a few relevant hashtags. Avoid clichés and fake enthusiasm. Return only the caption.`,
    prompt: (input) =>
      withContext(
        `Write a social caption for ${input.platform ?? "a general social post"}${input.tone ? ` in a ${input.tone} tone` : ""} based on this image.`,
        input,
      ),
  },
};
