import { handleAiRequest } from "@/lib/ai/handler";

// In-memory rate limiting/quota and the AI SDK need the Node runtime; never
// cache these responses.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ capability: string }> },
): Promise<Response> {
  const { capability } = await params;
  return handleAiRequest(request, capability);
}
