import { listApproved } from "@/lib/entries";
import { siteOrigin } from "@/lib/origin";

export const dynamic = "force-dynamic";

function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(loc: string, lastmod?: string): string {
  const mod = lastmod ? `\n    <lastmod>${xml(lastmod)}</lastmod>` : "";
  return `  <url>\n    <loc>${xml(loc)}</loc>${mod}\n  </url>`;
}

export async function GET(request: Request) {
  const origin = siteOrigin(request);
  const entries = await listApproved({ limit: 100 });
  const urls = [
    urlEntry(`${origin}/`),
    urlEntry(`${origin}/llms.txt`),
    urlEntry(`${origin}/.well-known/agent.json`),
    urlEntry(`${origin}/feed.xml`),
    ...entries.flatMap((entry) => [
      urlEntry(`${origin}/entries/${entry.slug}`, entry.updated_at),
      urlEntry(`${origin}/api/entries/${entry.slug}/SKILL.md`, entry.updated_at),
    ]),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
