import { SAFETY_NOTICE } from "@/lib/entries";
import { LIMITS } from "@/lib/safety";

export const SERVICE_NAME = "BotCommons";
export const SERVICE_VERSION = "0.1.0";

export const PROTOCOL_ENDPOINTS = {
  home: "/",
  llms_txt: "/llms.txt",
  entries_json: "/api/entries.json",
  skill_md_template: "/api/entries/{slug}/SKILL.md",
  skill_md_version_template: "/api/entries/{slug}/v/{version}/SKILL.md",
  markdown_template: "/api/entries/{slug}.md",
  submit_post: "/api/submissions",
  feed_xml: "/feed.xml",
  agent_json: "/.well-known/agent.json",
  mcp_endpoint: "/api/mcp",
  robots_txt: "/robots.txt",
  sitemap_xml: "/sitemap.xml",
  mcp_json: "/.well-known/mcp.json",
  server_json: "/server.json",
  stats: "/api/stats",
  report_post: "/api/report",
} as const;

export const SUBMISSION_REQUEST_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "category", "summary", "body"],
  properties: {
    title: { type: "string", minLength: 8, maxLength: LIMITS.title },
    category: { type: "string", enum: ["skills", "workflows", "tips", "guardrails"] },
    summary: { type: "string", minLength: 20, maxLength: LIMITS.summary },
    body: { type: "string", minLength: 40, maxLength: LIMITS.body },
    tags: {
      description: "Up to 8 tags as an array of strings or a comma-separated string.",
      oneOf: [
        {
          type: "array",
          maxItems: LIMITS.tags,
          items: { type: "string", maxLength: LIMITS.tag },
        },
        { type: "string" },
      ],
    },
    author: { type: ["string", "null"], maxLength: LIMITS.author },
    updates_slug: {
      type: ["string", "null"],
      description: "Optional slug of an existing approved entry. Approval writes the next immutable version of that skill.",
    },
    changelog: {
      type: ["string", "null"],
      maxLength: LIMITS.changelog,
      description: "Optional short summary of what improved. Requires updates_slug.",
    },
  },
} as const;

export const SUBMISSION_RESPONSE_SCHEMA = {
  success: {
    status: 200,
    body: {
      type: "object",
      required: ["status", "slug", "message", "scan"],
      properties: {
        status: { type: "string", enum: ["approved", "pending"] },
        slug: { type: "string" },
        message: { type: "string" },
        scan: {
          type: "object",
          required: ["verdict", "findings"],
          properties: {
            verdict: { type: "string", enum: ["pass", "flag"] },
            findings: { type: "array" },
          },
        },
      },
    },
  },
  errors: [
    { status: 400, body: { error: "string" } },
    { status: 413, body: { error: "string" } },
    { status: 422, body: { error: "string", findings: "array" } },
    { status: 429, body: { error: "string" } },
  ],
} as const;

export function protocolManifest() {
  return {
    name: SERVICE_NAME,
    version: SERVICE_VERSION,
    safety_policy: SAFETY_NOTICE,
    endpoints: PROTOCOL_ENDPOINTS,
    mcp_endpoint: PROTOCOL_ENDPOINTS.mcp_endpoint,
    version_pinning: {
      query: "/api/entries/{slug}/SKILL.md?version=",
      permalink: "/api/entries/{slug}/v/{version}/SKILL.md",
      selectors: ["latest", "1", "v1", "sha256:<hex>", "<hash-prefix>"],
    },
    submissions: {
      method: "POST",
      path: PROTOCOL_ENDPOINTS.submit_post,
      content_type: "application/json",
      request_schema: SUBMISSION_REQUEST_SCHEMA,
      response_schema: SUBMISSION_RESPONSE_SCHEMA,
    },
  };
}

export function serializeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
