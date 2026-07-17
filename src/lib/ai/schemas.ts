import { z } from "zod";
import { MAX_IMAGE_DATA_URL_BYTES } from "./config";
import { SOCIAL_PLATFORMS } from "./catalog";

const IMAGE_DATA_URL = /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/;

/** A base64 image data URL, size-bounded. This is the ONLY image field any AI route accepts. */
const imageDataUrl = z
  .string()
  .min(32, "Missing image data")
  .max(MAX_IMAGE_DATA_URL_BYTES, "Image is too large — it should be downscaled before sending")
  .regex(IMAGE_DATA_URL, "Expected a base64 image data URL");

/** Optional free-text hint the user can add. Bounded so it can't be abused as a prompt dump. */
const context = z.string().trim().max(500).optional();

const tone = z.enum(["neutral", "playful", "professional", "punchy"]).optional();

/** Per-capability input schemas. All `.strict()` so unknown fields are rejected. */
export const inputSchemas = {
  "alt-text": z.object({ image: imageDataUrl, context }).strict(),
  caption: z.object({ image: imageDataUrl, context, tone }).strict(),
  tags: z.object({ image: imageDataUrl, context }).strict(),
  filename: z.object({ image: imageDataUrl, context }).strict(),
  quality: z.object({ image: imageDataUrl }).strict(),
  marketplace: z
    .object({
      image: imageDataUrl,
      productName: z.string().trim().max(120).optional(),
      category: z.string().trim().max(80).optional(),
      context,
    })
    .strict(),
  social: z
    .object({
      image: imageDataUrl,
      platform: z.enum(SOCIAL_PLATFORMS).optional(),
      tone,
      context,
    })
    .strict(),
} as const;

/** Output schemas for `object`-mode capabilities (used by generateObject). */
export const tagsOutput = z.object({
  tags: z.array(z.string().max(40)).min(3).max(12).describe("Specific, lowercase keyword tags"),
  categories: z
    .array(z.string().max(40))
    .min(1)
    .max(3)
    .describe("Broad categories, e.g. 'nature', 'product', 'portrait'"),
});

export const filenameOutput = z.object({
  filename: z
    .string()
    .max(60)
    .describe("Short kebab-case name, 2–5 words, lowercase ASCII, no file extension"),
});

export const qualityOutput = z.object({
  rating: z.number().int().min(1).max(5).describe("Overall usability rating, 1 (poor) to 5 (excellent)"),
  blur: z.enum(["none", "slight", "significant"]).describe("Visible blur / lack of sharpness"),
  exposure: z.enum(["ok", "underexposed", "overexposed"]).describe("Overall exposure"),
  issues: z.array(z.string().max(120)).max(5).describe("Concrete problems you can see, if any"),
  summary: z.string().max(280).describe("One or two plain-language sentences"),
});

export type TagsResult = z.infer<typeof tagsOutput>;
export type FilenameResult = z.infer<typeof filenameOutput>;
export type QualityResult = z.infer<typeof qualityOutput>;
