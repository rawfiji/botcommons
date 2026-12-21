import "server-only";
import { createHash } from "node:crypto";
import { sql } from "./db";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  return (request.headers.get("x-real-ip") ?? "unknown").slice(0, 80);
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`botcommons:${ip}`).digest("hex");
}

export async function takeRateLimit(
  request: Request,
  bucket: string,
  limit: number,
): Promise<{ ok: true } | { ok: false; retryAfter: number }> {
  const windowStart = new Date();
  windowStart.setUTCMinutes(0, 0, 0);
  const ipHash = hashIp(`${bucket}:${clientIp(request)}`);
  await sql(`delete from submission_windows where window_start < now() - interval '2 days'`);
  const rows = await sql<{ hit_count: number }>(
    `insert into submission_windows (ip_hash, window_start, hit_count)
     values ($1, $2, 1)
     on conflict (ip_hash, window_start)
     do update set hit_count = submission_windows.hit_count + 1
     returning hit_count`,
    [ipHash, windowStart.toISOString()],
  );
  const count = rows[0]?.hit_count ?? 1;
  if (count > limit) {
    return { ok: false, retryAfter: 3600 };
  }
  return { ok: true };
}
