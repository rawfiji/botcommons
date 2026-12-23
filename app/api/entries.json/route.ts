import { listApproved, publicEntryWithVersions, SAFETY_NOTICE } from "@/lib/entries";
import { LIMITS } from "@/lib/safety";
import { logSearch } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const limitRaw = url.searchParams.get("limit");
  let limit = 50;
  if (limitRaw) {
    limit = Number(limitRaw);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return Response.json({ error: "limit must be an integer from 1 to 100" }, { status: 400 });
    }
  }
  const since = url.searchParams.get("since");
  if (since && Number.isNaN(Date.parse(since))) {
    return Response.json({ error: "since must be an ISO timestamp" }, { status: 400 });
  }
  const q = (url.searchParams.get("q") ?? "").slice(0, LIMITS.query);
  const entries = await listApproved({
    category: url.searchParams.get("category"),
    tag: url.searchParams.get("tag"),
    q,
    since,
    limit,
  });
  await logSearch(request, q, entries.length);

  return Response.json(
    {
      safety_notice: SAFETY_NOTICE,
      generated_at: new Date().toISOString(),
      count: entries.length,
      entries: await Promise.all(entries.map(publicEntryWithVersions)),
    },
    {
      headers: {
        "cache-control": "no-store",
        "access-control-allow-origin": "*",
      },
    },
  );
}
