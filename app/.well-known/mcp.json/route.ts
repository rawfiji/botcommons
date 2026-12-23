import { mcpServerDocument } from "@/lib/mcp-registry";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(mcpServerDocument(), {
    headers: {
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    },
  });
}
