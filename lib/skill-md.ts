import { createHash } from "node:crypto";

export function yamlEscape(value: string): string {
  return JSON.stringify(value);
}

export function renderSkillMarkdown(entry: { title: string; summary: string; body: string }): string {
  return `---
name: ${yamlEscape(entry.title)}
description: ${yamlEscape(entry.summary)}
---
# ${entry.title}

${entry.body}
`;
}

export function skillContentHash(skillMd: string): string {
  return createHash("sha256").update(skillMd, "utf8").digest("hex");
}

export function versionTag(version: number): string {
  return `v${version}`;
}

export function pinnedSkillUrl(slug: string, version: number): string {
  return `/api/entries/${slug}/v/${version}/SKILL.md`;
}
