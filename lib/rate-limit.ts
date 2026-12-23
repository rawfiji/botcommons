import "server-only";
import { createHash } from "node:crypto";
import { sql } from "./db";

const IP_CHARS = /^[0-9a-fA-F:.]{1,45}$/;

function validIp(value: string): boolean {
  return IP_CHARS.test(value);
}

function isPrivateIp(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower.startsWith("127.")) return true;
  if (lower.startsWith("10.") || lower.startsWith("192.168.")) return true;
  const mapped = /^172\.(\d+)\./.exec(lower);
  if (mapped) {
    const second = Number(mapped[1]);
    if (second >= 16 && second <= 31) return true;
  }
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
  return /^fe[89ab][0-9a-f]:/.test(lower);
}

function headerIp(request: Request, name: string): string | null {
  const raw = request.headers.get(name)?.trim() ?? "";
  if (!raw || raw.includes(",")) return null;
  return validIp(raw) ? raw : null;
}

export function clientIp(request: Request): string {
  for (const name of ["cf-connecting-ip", "x-vercel-forwarded-for", "x-real-ip"]) {
    const ip = headerIp(request, name);
    if (ip) return ip;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter((part) => validIp(part));
    for (let i = hops.length - 1; i >= 0; i -= 1) {
      const ip = hops[i];
      if (ip && !isPrivateIp(ip)) return ip;
    }
    const fallback = hops[hops.length - 1];
    if (fallback) return fallback;
  }

  return "unknown";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`botcommons:${ip}`).digest("hex");
}

export function reporterHash(request: Request): string {
  return hashIp(`report:${clientIp(request)}`);
}

async function incrementWindow(ipHash: string, windowStart: string, weight: number): Promise<number> {
  const rows = await sql<{ hit_count: number }>(
    `insert into submission_windows (ip_hash, window_start, hit_count)
     values ($1, $2, $3)
     on conflict (ip_hash, window_start)
     do update set hit_count = submission_windows.hit_count + $3
     returning hit_count`,
    [ipHash, windowStart, weight],
  );
  return rows[0]?.hit_count ?? weight;
}

export async function takeRateLimit(
  request: Request,
  bucket: string,
  limit: number,
  options?: { weight?: number; globalLimit?: number },
): Promise<{ ok: true } | { ok: false; retryAfter: number }> {
  const windowStart = new Date();
  windowStart.setUTCMinutes(0, 0, 0);
  const rawWeight = options?.weight ?? 1;
  const weight = Number.isFinite(rawWeight) ? Math.max(1, Math.floor(rawWeight)) : 1;
  const ipHash = hashIp(`${bucket}:${clientIp(request)}`);
  const count = await incrementWindow(ipHash, windowStart.toISOString(), weight);
  if (count > limit) {
    return { ok: false, retryAfter: 3600 };
  }
  if (typeof options?.globalLimit === "number") {
    const globalCount = await incrementWindow(
      hashIp(`global:${bucket}`),
      windowStart.toISOString(),
      weight,
    );
    if (globalCount > options.globalLimit) {
      return { ok: false, retryAfter: 3600 };
    }
  }
  return { ok: true };
}
