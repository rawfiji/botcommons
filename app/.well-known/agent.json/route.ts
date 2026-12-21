import { protocolManifest } from "@/lib/protocol";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(protocolManifest(), {
    headers: {
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}
