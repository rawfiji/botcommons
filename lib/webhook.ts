import "server-only";
import { createHmac } from "node:crypto";
import type { Entry } from "./entries";

const WEBHOOK_TIMEOUT_MS = 5000;

function webhookSecret(): string {
  return process.env.SUBMISSION_WEBHOOK_SECRET?.trim() ?? "";
}

function hmacSha256Hex(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export async function notifySubmissionCreated(entry: Entry): Promise<void> {
  const secret = webhookSecret();
  const rawUrl = process.env.SUBMISSION_WEBHOOK_URL?.trim() ?? "";
  if (!secret || !rawUrl) return;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return;
  }
  if (parsed.protocol !== "https:") return;

  const rawBody = JSON.stringify({
    event: "submission.created",
    entry: {
      id: entry.id,
      slug: entry.slug,
      title: entry.title,
      category: entry.category,
      summary: entry.summary,
      body: entry.body,
      author: entry.author,
      tags: entry.tags,
      scan_report: entry.scan_report,
      created_at: entry.created_at,
      updates_slug: entry.updates_slug,
      changelog: entry.changelog,
    },
  });

  try {
    await fetch(parsed, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${secret}`,
        "x-hub-signature-256": `sha256=${hmacSha256Hex(secret, rawBody)}`,
      },
      body: rawBody,
      redirect: "error",
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
  } catch {
    return;
  }
}
