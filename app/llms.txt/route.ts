import { llmsTxtBody } from "@/lib/llms";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(llmsTxtBody(), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
