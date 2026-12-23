import "server-only";
import { sql } from "./db";
import { getApprovedBySlug } from "./entries";
import { reporterHash, takeRateLimit } from "./rate-limit";
import { LIMITS, scanSubmission } from "./safety";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_REPORT_BYTES = 4000;

export type OpenReportGroup = {
  slug: string;
  count: number;
  reasons: string[];
  latest_at: string;
};

export async function handleReport(request: Request): Promise<Response> {
  if (Number(request.headers.get("content-length")) > MAX_REPORT_BYTES) {
    return Response.json({ error: "Report is too large." }, { status: 413 });
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > MAX_REPORT_BYTES) {
    return Response.json({ error: "Report is too large." }, { status: 413 });
  }

  const limited = await takeRateLimit(request, "report", 12, { globalLimit: 100 });
  if (!limited.ok) {
    return Response.json(
      { error: "Too many reports from this network. Try again later." },
      { status: 429, headers: { "retry-after": String(limited.retryAfter), "cache-control": "no-store" } },
    );
  }

  let raw: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ error: "Send a JSON object." }, { status: 400 });
    }
    raw = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Send a JSON object." }, { status: 400 });
  }

  const slug = String(raw.slug ?? "").trim();
  const reason = String(raw.reason ?? "").trim();
  if (!SLUG.test(slug)) {
    return Response.json({ error: "slug must name a published entry." }, { status: 400 });
  }
  if (reason.length < 8 || reason.length > LIMITS.note) {
    return Response.json({ error: `reason must be 8 to ${LIMITS.note} characters.` }, { status: 400 });
  }

  const scan = scanSubmission({
    title: "Skill report",
    summary: "A report asking for another review of a published skill.",
    body: "A published skill was reported for another moderator review.",
    author: "",
    tags: [],
    changelog: reason,
  });
  if (scan.verdict === "block") {
    return Response.json({ error: "The safety scanner blocked this report." }, { status: 422 });
  }

  const entry = await getApprovedBySlug(slug);
  if (!entry) return Response.json({ error: "not found" }, { status: 404 });

  await sql(
    `insert into skill_reports (entry_id, slug, reason, reporter_hash)
     values ($1, $2, $3, $4)
     on conflict do nothing`,
    [entry.id, entry.slug, reason, reporterHash(request)],
  );
  return Response.json(
    {
      status: "received",
      slug: entry.slug,
      message: "Report recorded for moderator review.",
    },
    { status: 202, headers: { "cache-control": "no-store" } },
  );
}

export async function listOpenReports(): Promise<OpenReportGroup[]> {
  const rows = await sql<{ slug: string; reason: string; created_at: string | Date }>(
    `select slug, reason, created_at
       from skill_reports
      where dismissed_at is null
      order by created_at desc`,
  );
  const groups = new Map<string, OpenReportGroup>();
  for (const row of rows) {
    const created = row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at);
    const existing = groups.get(row.slug);
    if (!existing) {
      groups.set(row.slug, { slug: row.slug, count: 1, reasons: [row.reason], latest_at: created });
      continue;
    }
    existing.count += 1;
    if (existing.reasons.length < 5) existing.reasons.push(row.reason);
  }
  return [...groups.values()];
}

export async function dismissReportsForSlug(slug: string): Promise<void> {
  await sql(`update skill_reports set dismissed_at = now() where slug = $1 and dismissed_at is null`, [slug]);
}
