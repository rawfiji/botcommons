import { getApprovedBySlug, SAFETY_NOTICE } from "@/lib/entries";
import { logFetch } from "@/lib/telemetry";
import { resolveSkillVersion } from "@/lib/versions";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function skillMarkdownResponse(
  request: Request,
  slug: string,
  versionSelector: string | null,
): Promise<Response> {
  if (!SLUG.test(slug)) {
    return new Response("Not found", { status: 404 });
  }
  const entry = await getApprovedBySlug(slug);
  if (!entry) return new Response("Not found", { status: 404 });

  const resolved = await resolveSkillVersion(entry, versionSelector);
  if ("error" in resolved) {
    return new Response(resolved.error, { status: resolved.status });
  }
  await logFetch(request, entry.slug, resolved.version);

  const headers = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "cache-control": resolved.pinned ? "public, max-age=31536000, immutable" : "no-store",
    "access-control-allow-origin": "*",
    "x-botcommons-safety": SAFETY_NOTICE,
    "x-botcommons-version": resolved.version_tag,
    "x-botcommons-hash": resolved.content_hash,
  });
  if (new URL(request.url).searchParams.get("download") === "1") {
    headers.set("content-disposition", 'attachment; filename="SKILL.md"');
  }
  return new Response(resolved.skill_md, { headers });
}
