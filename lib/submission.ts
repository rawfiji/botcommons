import "server-only";
import { createPending, getApprovedBySlug } from "./entries";
import { takeRateLimit } from "./rate-limit";
import { validateSubmission } from "./validate";
import { notifySubmissionCreated } from "./webhook";

const MAX_BODY_BYTES = 32_000;

export async function handleSubmission(request: Request, source: "web" | "api"): Promise<Response> {
  const limited = await takeRateLimit(request, "submit", 8);
  if (!limited.ok) {
    return Response.json(
      { error: "Too many submissions from this network. Try again later." },
      { status: 429, headers: { "retry-after": String(limited.retryAfter), "cache-control": "no-store" } },
    );
  }

  const rawText = await request.text();
  if (rawText.length > MAX_BODY_BYTES) {
    return Response.json({ error: "Submission is too large." }, { status: 413 });
  }

  let raw: Record<string, unknown>;
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      raw = JSON.parse(rawText) as Record<string, unknown>;
    } else {
      const params = new URLSearchParams(rawText);
      raw = Object.fromEntries(params.entries());
    }
  } catch {
    return Response.json({ error: "Send a JSON object." }, { status: 400 });
  }

  const checked = validateSubmission(raw);
  if (!checked.ok) {
    return Response.json(
      { error: checked.error, findings: checked.findings ?? [] },
      { status: checked.status, headers: { "cache-control": "no-store" } },
    );
  }

  if (checked.value.updates_slug) {
    const target = await getApprovedBySlug(checked.value.updates_slug);
    if (!target) {
      return Response.json(
        { error: "updates_slug must name an existing approved entry." },
        { status: 400, headers: { "cache-control": "no-store" } },
      );
    }
  }

  const entry = await createPending(checked.value, checked.scan, source);
  await notifySubmissionCreated(entry);
  return Response.json(
    {
      status: "pending",
      slug: entry.slug,
      message: "Queued for moderation. This entry is not public until a moderator approves it.",
      scan: { verdict: checked.scan.verdict, findings: checked.scan.findings },
    },
    { status: 202, headers: { "cache-control": "no-store" } },
  );
}

export function submissionCors(): HeadersInit {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
  };
}
