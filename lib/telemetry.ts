import "server-only";
import { sql } from "./db";
import { takeRateLimit } from "./rate-limit";
import { LIMITS } from "./safety";

const PRUNE_INTERVAL_MS = 60 * 60 * 1000;
const pruneState = globalThis as unknown as { telemetryPruneAt?: number };

export function normalizeSearchQuery(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, LIMITS.query);
}

async function pruneOld(): Promise<void> {
  const now = Date.now();
  if (pruneState.telemetryPruneAt && now - pruneState.telemetryPruneAt < PRUNE_INTERVAL_MS) return;
  pruneState.telemetryPruneAt = now;
  try {
    await sql(`delete from skill_searches where created_at < now() - interval '90 days'`);
    await sql(`delete from skill_fetches where created_at < now() - interval '90 days'`);
    await sql(`delete from skill_submission_events where created_at < now() - interval '90 days'`);
    await sql(`delete from skill_reports where created_at < now() - interval '180 days'`);
    await sql(`delete from submission_windows where window_start < now() - interval '2 days'`);
    await sql(
      `delete from skill_searches where id in (select id from skill_searches order by created_at desc offset 50000)`,
    );
    await sql(
      `delete from skill_fetches where id in (select id from skill_fetches order by created_at desc offset 50000)`,
    );
  } catch {
    return;
  }
}

async function telemetryAllowed(request: Request): Promise<boolean> {
  try {
    const limited = await takeRateLimit(request, "telemetry", 300, { globalLimit: 3000 });
    return limited.ok;
  } catch {
    return false;
  }
}

export async function logSearch(
  request: Request,
  query: string | null | undefined,
  resultCount: number,
): Promise<void> {
  await pruneOld();
  const normalized = normalizeSearchQuery(query);
  if (!normalized) return;
  if (!(await telemetryAllowed(request))) return;
  try {
    await sql(`insert into skill_searches (query, result_count) values ($1, $2)`, [normalized, resultCount]);
  } catch {
    return;
  }
}

export async function logFetch(request: Request, slug: string, version: number | null): Promise<void> {
  await pruneOld();
  if (!(await telemetryAllowed(request))) return;
  try {
    await sql(`insert into skill_fetches (slug, version) values ($1, $2)`, [slug, version]);
  } catch {
    return;
  }
}

export async function logSubmission(outcome: "approved" | "pending" | "blocked"): Promise<void> {
  await pruneOld();
  try {
    await sql(`insert into skill_submission_events (outcome) values ($1)`, [outcome]);
  } catch {
    return;
  }
}

export async function readStats() {
  const published = await sql<{ count: string }>(
    `select count(*)::text as count from entries where status = 'approved'`,
  );
  const searches = await sql<{ window: string; count: string }>(
    `select 'all' as window, count(*)::text as count from skill_searches
     union all
     select '30d', count(*)::text from skill_searches where created_at >= now() - interval '30 days'
     union all
     select '7d', count(*)::text from skill_searches where created_at >= now() - interval '7 days'`,
  );
  const topFetched = await sql<{ slug: string; fetches: string }>(
    `select slug, count(*)::text as fetches
       from skill_fetches
      group by slug
      order by count(*) desc, slug asc
      limit 10`,
  );
  const submissions = await sql<{ outcome: string; count: string }>(
    `select outcome, count(*)::text as count
       from skill_submission_events
      where created_at >= now() - interval '30 days'
      group by outcome`,
  );

  const searchCounts = { "7d": 0, "30d": 0, all_time: 0 };
  for (const row of searches) {
    if (row.window === "7d") searchCounts["7d"] = Number(row.count);
    if (row.window === "30d") searchCounts["30d"] = Number(row.count);
    if (row.window === "all") searchCounts.all_time = Number(row.count);
  }

  const submissionCounts = { approved: 0, pending: 0, blocked: 0 };
  for (const row of submissions) {
    if (row.outcome === "approved" || row.outcome === "pending" || row.outcome === "blocked") {
      submissionCounts[row.outcome] = Number(row.count);
    }
  }

  return {
    published_skills: Number(published[0]?.count ?? 0),
    searches: searchCounts,
    top_fetched_skills: topFetched.map((row) => ({ slug: row.slug, fetches: Number(row.fetches) })),
    submissions_30d: submissionCounts,
  };
}

export async function readMissingSearches(): Promise<{ query: string; searches: number }[]> {
  const missing = await sql<{ query: string; searches: string }>(
    `select query, count(*)::text as searches
       from skill_searches
      where result_count = 0
      group by query
      order by count(*) desc, query asc
      limit 10`,
  );
  return missing.map((row) => ({ query: row.query, searches: Number(row.searches) }));
}
