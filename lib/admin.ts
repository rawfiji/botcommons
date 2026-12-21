import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bc_admin";
const SESSION_HOURS = 12;

export function adminToken(): string {
  return process.env.ADMIN_TOKEN?.trim() ?? "";
}

export function adminConfigured(): boolean {
  return adminToken() !== "";
}

export function tokensMatch(provided: string, expected: string): boolean {
  const left = createHmac("sha256", "botcommons-compare").update(provided).digest();
  const right = createHmac("sha256", "botcommons-compare").update(expected).digest();
  return timingSafeEqual(left, right) && provided.length > 0 && expected.length > 0;
}

export function signSession(token: string, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + SESSION_HOURS * 3600;
  const nonce = createHmac("sha256", token).update(String(now)).digest("hex").slice(0, 16);
  const payload = `v1.${exp}.${nonce}`;
  const sig = createHmac("sha256", token).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySession(value: string, token: string, now = Date.now()): boolean {
  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const payload = `${parts[0]}.${parts[1]}.${parts[2]}`;
  const expected = createHmac("sha256", token).update(payload).digest("hex");
  const given = parts[3] ?? "";
  if (given.length !== expected.length) return false;
  if (!timingSafeEqual(Buffer.from(given), Buffer.from(expected))) return false;
  const exp = Number(parts[1]);
  return Number.isFinite(exp) && exp * 1000 > now;
}

export async function isAdminRequest(): Promise<boolean> {
  const token = adminToken();
  if (!token) return false;
  const jar = await cookies();
  const value = jar.get(ADMIN_COOKIE)?.value ?? "";
  return verifySession(value, token);
}

export function sessionCookie(value: string, request: Request): string {
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const parts = [
    `${ADMIN_COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_HOURS * 3600}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const parts = [`${ADMIN_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function mutationAllowed(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return origin !== null && origin !== "null" && origin !== "";
}

export function unauthorized(): Response {
  return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
}

export function locked(): Response {
  return Response.json(
    { error: "moderation_locked", message: "Moderation is locked until the admin token is configured." },
    { status: 503, headers: { "cache-control": "no-store" } },
  );
}
