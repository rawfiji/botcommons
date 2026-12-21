import { skillMarkdownResponse } from "@/lib/skill-response";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string; version: string }> },
) {
  const { slug, version } = await context.params;
  return skillMarkdownResponse(request, slug, version);
}
