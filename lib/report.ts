import "server-only";
import { getApprovedBySlug, setStatus } from "./entries";
import { takeRateLimit } from "./rate-limit";
import { LIMITS, scanSubmission } from "./safety";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function handleReport(request: Request): Promise<Response> {
  const limited = await takeRateLimit(request, "report", 12);
  if (!limited.ok) {
    return Response.json(
      { error: "Too many reports from this network. Try again later." },
      { status: 429, headers: { "retry-after": String(limited.retryAfter), "cache-control": "no-store" } },
    );
  }

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Send a JSON object." }, { status: 400 });
  }

  const slug = String(raw.slug ?? "").trim();
  const reason = String(raw.reason ?? "").trim();
  if (!SLUG.test(slug)) {
    return Response.json({ error: "slug must name a published entry." }, { status: 400 });
  }
  if (reason.length < 8 || reason.length > LIMITS.note) {
    return Response.json({ error: `reason must be 8 to ${LIMITS.note} characters.` }, { status: 400 });
  }

  const scan = scanSubmission({
    title: "Skill report",
    summary: "A report asking for another review of a published skill.",
    body: "A published skill was reported for another moderator review.",
    author: "",
    tags: [],
    changelog: reason,
  });
  if (scan.verdict === "block") {
    return Response.json({ error: "The safety scanner blocked this report." }, { status: 422 });
  }

  const entry = await getApprovedBySlug(slug);
  if (!entry) return Response.json({ error: "not found" }, { status: 404 });

  await setStatus(entry.id, "pending", reason);
  return Response.json(
    {
      status: "pending",
      slug: entry.slug,
      message: "This entry is back in review and is hidden until a moderator publishes it again.",
    },
    { status: 202, headers: { "cache-control": "no-store" } },
  );
}
