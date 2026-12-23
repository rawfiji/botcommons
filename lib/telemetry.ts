import "server-only";
import { sql } from "./db";
import { LIMITS } from "./safety";

export function normalizeSearchQuery(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase().replace(/\s+/g, " ").slice(0, LIMITS.query);
}

export async function logSearch(query: string | null | undefined, resultCount: number): Promise<void> {
  const normalized = normalizeSearchQuery(query);
  if (!normalized) return;
  try {
    await sql(`insert into skill_searches (query, result_count) values ($1, $2)`, [normalized, resultCount]);
  } catch {
    return;
  }
}

export async function logFetch(slug: string, version: number | null): Promise<void> {
  try {
    await sql(`insert into skill_fetches (slug, version) values ($1, $2)`, [slug, version]);
  } catch {
    return;
  }
}

export async function logSubmission(outcome: "approved" | "pending" | "blocked"): Promise<void> {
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
  const missing = await sql<{ query: string; searches: string }>(
    `select query, count(*)::text as searches
       from skill_searches
      where result_count = 0
      group by query
      order by count(*) desc, query asc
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
    missing_skills: missing.map((row) => ({ query: row.query, searches: Number(row.searches) })),
    submissions_30d: submissionCounts,
  };
}
