import { clearSessionCookie, mutationAllowed } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!mutationAllowed(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  return new Response(null, {
    status: 303,
    headers: {
      location: "/admin",
      "set-cookie": clearSessionCookie(request),
      "cache-control": "no-store",
    },
  });
}
