import { entryMarkdown, getApprovedBySlug } from "@/lib/entries";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug: raw } = await context.params;
  if (!raw.endsWith(".md")) {
    return new Response("Not found", { status: 404 });
  }
  const slug = raw.slice(0, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return new Response("Not found", { status: 404 });
  }
  const entry = await getApprovedBySlug(slug);
  if (!entry) return new Response("Not found", { status: 404 });
  return new Response(entryMarkdown(entry), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}
