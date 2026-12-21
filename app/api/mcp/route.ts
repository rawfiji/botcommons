import { handleMcpPost, MCP_CORS, mcpDiscovery } from "@/lib/mcp";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: MCP_CORS });
}

export async function GET() {
  return Response.json(mcpDiscovery(), {
    headers: { ...MCP_CORS, "cache-control": "no-store" },
  });
}

export async function POST(request: Request) {
  return handleMcpPost(request);
}
