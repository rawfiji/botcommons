import { skillMarkdownResponse } from "@/lib/skill-response";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const version = new URL(request.url).searchParams.get("version");
  return skillMarkdownResponse(request, slug, version);
}
