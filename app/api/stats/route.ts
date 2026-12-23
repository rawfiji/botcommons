import { readStats } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await readStats(), {
    headers: {
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}
