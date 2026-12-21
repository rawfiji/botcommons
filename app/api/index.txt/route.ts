import { listApproved } from "@/lib/entries";
import { compactEntryIndex, llmsTxtBody } from "@/lib/llms";
import { HOME_LINK } from "@/lib/negotiate";

export const dynamic = "force-dynamic";

export async function GET() {
  const entries = await listApproved({ limit: 100 });
  const body = `${llmsTxtBody()}\n${compactEntryIndex(entries)}`;
  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      link: HOME_LINK,
      vary: "Accept",
    },
  });
}
