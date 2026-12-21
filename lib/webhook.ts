import "server-only";
import { createHmac } from "node:crypto";
import type { Entry } from "./entries";

const DEFAULT_WEBHOOK_URL =
  "https://api2.cursor.sh/automations/webhook/a7a6607b-ba22-5faf-acee-be7cd43986c2";
const WEBHOOK_TIMEOUT_MS = 5000;

function webhookUrl(): string {
  return process.env.SUBMISSION_WEBHOOK_URL?.trim() || DEFAULT_WEBHOOK_URL;
}

function webhookSecret(): string {
  return process.env.SUBMISSION_WEBHOOK_SECRET?.trim() ?? "";
}

function hmacSha256Hex(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export async function notifySubmissionCreated(entry: Entry): Promise<void> {
  const secret = webhookSecret();
  if (!secret) return;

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
    await fetch(webhookUrl(), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${secret}`,
        "x-hub-signature-256": `sha256=${hmacSha256Hex(secret, rawBody)}`,
      },
      body: rawBody,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
  } catch {
    return;
  }
}
