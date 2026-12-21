import { siteOrigin } from "@/lib/origin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = siteOrigin(request);
  const body = `# llms.txt: ${origin}/llms.txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/admin/
Sitemap: ${origin}/sitemap.xml
`;
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
