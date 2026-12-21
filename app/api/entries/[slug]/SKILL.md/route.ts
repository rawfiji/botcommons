import { entrySkillMarkdown, getApprovedBySlug, SAFETY_NOTICE } from "@/lib/entries";

export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!SLUG.test(slug)) {
    return new Response("Not found", { status: 404 });
  }
  const entry = await getApprovedBySlug(slug);
  if (!entry) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "x-botcommons-safety": SAFETY_NOTICE,
  });
  if (new URL(request.url).searchParams.get("download") === "1") {
    headers.set("content-disposition", 'attachment; filename="SKILL.md"');
  }

  return new Response(entrySkillMarkdown(entry), { headers });
}
