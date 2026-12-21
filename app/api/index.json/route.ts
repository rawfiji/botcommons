import { listApproved, publicEntryWithVersions, SAFETY_NOTICE } from "@/lib/entries";
import { HOME_LINK } from "@/lib/negotiate";
import { protocolManifest } from "@/lib/protocol";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await listApproved({ limit: 100 });
  return Response.json(
    {
      ...protocolManifest(),
      safety_notice: SAFETY_NOTICE,
      generated_at: new Date().toISOString(),
      count: entries.length,
      entries: await Promise.all(entries.map(publicEntryWithVersions)),
    },
    {
      headers: {
        "cache-control": "no-store",
        "access-control-allow-origin": "*",
        link: HOME_LINK,
        vary: "Accept",
      },
    },
  );
}
