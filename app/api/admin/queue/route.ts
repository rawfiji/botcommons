import { adminConfigured, isAdminRequest, locked, unauthorized } from "@/lib/admin";
import { listForModerator } from "@/lib/entries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!adminConfigured()) return locked();
  if (!(await isAdminRequest())) return unauthorized();
  const entries = await listForModerator();
  return Response.json(
    { entries },
    { headers: { "cache-control": "private, no-store" } },
  );
}
