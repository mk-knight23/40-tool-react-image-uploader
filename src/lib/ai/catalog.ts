/**
 * Client-safe AI metadata. This module has NO server imports and reads no
 * private env vars, so it is safe to import from browser components. It defines
 * the capability list the UI renders and the client-side limits.
 */

export type AiCapabilityId =
  | "alt-text"
  | "caption"
  | "tags"
  | "filename"
  | "quality"
  | "marketplace"
  | "social";

/**
 * How a capability's response is shaped:
 * - `stream`: a plain text stream (progressive UI).
 * - `object`: a single JSON object (structured result).
 */
export type AiMode = "stream" | "object";

export interface AiCapabilityMeta {
  id: AiCapabilityId;
  label: string;
  description: string;
  mode: AiMode;
}

export const AI_CAPABILITIES: readonly AiCapabilityMeta[] = [
  {
    id: "alt-text",
    label: "Alt text",
    description: "Accessible one-line description for screen readers.",
    mode: "stream",
  },
  {
    id: "caption",
    label: "Caption",
    description: "A natural caption describing the scene.",
    mode: "stream",
  },
  {
    id: "tags",
    label: "Tags & categories",
    description: "Suggested keywords and broad categories for your library.",
    mode: "object",
  },
  {
    id: "filename",
    label: "Smart filename",
    description: "A short, descriptive kebab-case name based on the content.",
    mode: "object",
  },
  {
    id: "quality",
    label: "Quality check",
    description: "Blur, exposure, and framing notes about the image.",
    mode: "object",
  },
  {
    id: "marketplace",
    label: "Marketplace description",
    description: "A listing description based on what's visible in the photo.",
    mode: "stream",
  },
  {
    id: "social",
    label: "Social caption",
    description: "A short caption with a few hashtags for social posts.",
    mode: "stream",
  },
] as const;

export function getCapabilityMeta(id: AiCapabilityId): AiCapabilityMeta {
  const meta = AI_CAPABILITIES.find((capability) => capability.id === id);
  if (!meta) throw new Error(`Unknown AI capability: ${id}`);
  return meta;
}

/** Longest edge (px) the client downscales to before sending — privacy + cost. */
export const MAX_SEND_EDGE = 1024;

/** JPEG quality used for the downscaled payload sent to the AI route. */
export const SEND_JPEG_QUALITY = 0.85;

/** Browser-side soft daily limit shown in the UI (server enforces its own cap). */
export const CLIENT_DAILY_QUOTA = 40;

/** Social platforms offered for the social-caption capability. */
export const SOCIAL_PLATFORMS = [
  "instagram",
  "x",
  "linkedin",
  "facebook",
  "tiktok",
  "pinterest",
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
