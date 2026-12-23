import { listApproved, SAFETY_NOTICE } from "@/lib/entries";
import { publicUrl } from "@/lib/origin";

export const dynamic = "force-dynamic";

function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const entries = await listApproved({ limit: 50 });
  const updated = entries[0]?.updated_at ?? new Date().toISOString();
  const items = entries
    .map(
      (entry) => `  <entry>
    <title>${xml(entry.title)}</title>
    <id>urn:botcommons:${xml(entry.slug)}</id>
    <link href="${xml(publicUrl(`/entries/${entry.slug}`))}" />
    <link rel="alternate" type="text/markdown" href="${xml(publicUrl(`/api/entries/${entry.slug}.md`))}" />
    <updated>${xml(entry.updated_at)}</updated>
    <published>${xml(entry.published_at ?? entry.updated_at)}</published>
    <summary>${xml(entry.summary)}</summary>
    <category term="${xml(entry.category)}" />
    <author><name>${xml(entry.author ?? "Unattributed")}</name></author>
  </entry>`,
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>BotCommons</title>
  <subtitle>${xml(SAFETY_NOTICE)}</subtitle>
  <id>urn:botcommons:feed</id>
  <link href="${xml(publicUrl("/feed.xml"))}" rel="self" />
  <link href="${xml(publicUrl("/"))}" />
  <updated>${xml(updated)}</updated>
${items}
</feed>
`;

  return new Response(body, {
    headers: {
      "content-type": "application/atom+xml; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
