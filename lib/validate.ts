import { isCategoryId, parseCategory, type CategoryId } from "./categories";
import { LIMITS, scanSubmission, type ScanReport } from "./safety";

export type SubmissionInput = {
  title: string;
  category: CategoryId;
  summary: string;
  body: string;
  tags: string[];
  author: string | null;
};

export type ValidationResult =
  | { ok: true; value: SubmissionInput; scan: ScanReport }
  | { ok: false; status: number; error: string; findings?: ScanReport["findings"] };

export function normalizeTags(raw: unknown): string[] {
  const parts = Array.isArray(raw)
    ? raw.map((item) => String(item))
    : String(raw ?? "")
        .split(",")
        .map((item) => item.trim());
  const tags: string[] = [];
  for (const part of parts) {
    const tag = part
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, LIMITS.tag);
    if (tag && !tags.includes(tag)) tags.push(tag);
  }
  return tags.slice(0, LIMITS.tags + 1);
}

export function validateSubmission(raw: Record<string, unknown>): ValidationResult {
  const honeypot = String(raw.company_website ?? raw.website ?? "").trim();
  if (honeypot !== "") {
    return { ok: false, status: 400, error: "Submission rejected." };
  }

  const title = String(raw.title ?? "").trim();
  const summary = String(raw.summary ?? "").trim();
  const body = String(raw.body ?? "").trim();
  const authorRaw = String(raw.author ?? "").trim();
  const category = parseCategory(String(raw.category ?? ""));
  const tags = normalizeTags(raw.tags);

  if (!category || !isCategoryId(category)) {
    return { ok: false, status: 400, error: "Choose a valid category." };
  }

  const scan = scanSubmission({
    title,
    summary,
    body,
    author: authorRaw,
    tags,
  });

  if (scan.verdict === "block") {
    return {
      ok: false,
      status: 422,
      error: "The safety scanner blocked this submission.",
      findings: scan.findings.filter((finding) => finding.severity === "block"),
    };
  }

  return {
    ok: true,
    value: {
      title,
      category,
      summary,
      body,
      tags,
      author: authorRaw === "" ? null : authorRaw,
    },
    scan,
  };
}

export function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
  return slug || "entry";
}
