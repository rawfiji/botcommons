import { adminConfigured, adminToken, sessionCookie, signSession, tokensMatch } from "@/lib/admin";
import { takeRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return new Response(null, { status: 303, headers: { location: "/admin" } });
  }
  const limited = await takeRateLimit(request, "admin-login", 12);
  if (!limited.ok) {
    return new Response(null, { status: 303, headers: { location: "/admin?error=1" } });
  }

  const contentType = request.headers.get("content-type") ?? "";
  let token = "";
  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as { token?: string };
    token = String(body.token ?? "");
  } else {
    const form = await request.formData();
    token = String(form.get("token") ?? "");
  }

  if (!tokensMatch(token, adminToken())) {
    return new Response(null, { status: 303, headers: { location: "/admin?error=1" } });
  }

  return new Response(null, {
    status: 303,
    headers: {
      location: "/admin",
      "set-cookie": sessionCookie(signSession(adminToken()), request),
      "cache-control": "no-store",
    },
  });
}
