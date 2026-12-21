import "server-only";
import { sql } from "./db";
import { pinnedSkillUrl, renderSkillMarkdown, skillContentHash, versionTag } from "./skill-md";

export type SkillVersion = {
  id: string;
  entry_id: string;
  version: number;
  content_hash: string;
  skill_md: string;
  changelog: string | null;
  created_at: string;
};

export type VersionRef = {
  version: number;
  version_tag: string;
  content_hash: string;
  created_at: string;
  pinned_url: string;
  changelog: string | null;
};

export type ResolvedSkill = {
  skill_md: string;
  version: number;
  version_tag: string;
  content_hash: string;
  pinned_url: string;
  versions: VersionRef[];
  pinned: boolean;
};

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

function mapVersion(row: Record<string, unknown>): SkillVersion {
  return {
    id: String(row.id),
    entry_id: String(row.entry_id),
    version: Number(row.version),
    content_hash: String(row.content_hash),
    skill_md: String(row.skill_md),
    changelog: row.changelog == null || String(row.changelog) === "" ? null : String(row.changelog),
    created_at: asIso(row.created_at),
  };
}

function toRef(slug: string, row: SkillVersion): VersionRef {
  return {
    version: row.version,
    version_tag: versionTag(row.version),
    content_hash: `sha256:${row.content_hash}`,
    created_at: row.created_at,
    pinned_url: pinnedSkillUrl(slug, row.version),
    changelog: row.changelog,
  };
}

export async function listEntryVersions(entryId: string): Promise<SkillVersion[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from entry_versions where entry_id = $1 order by version asc`,
    [entryId],
  );
  return rows.map(mapVersion);
}

export async function snapshotEntryVersion(
  entry: {
    id: string;
    title: string;
    summary: string;
    body: string;
  },
  changelog: string | null = null,
): Promise<SkillVersion> {
  const skillMd = renderSkillMarkdown(entry);
  const contentHash = skillContentHash(skillMd);
  const existing = await sql<Record<string, unknown>>(
    `select * from entry_versions where entry_id = $1 and content_hash = $2 limit 1`,
    [entry.id, contentHash],
  );
  if (existing[0]) return mapVersion(existing[0]);

  const nextRows = await sql<{ next_version: number }>(
    `select coalesce(max(version), 0) + 1 as next_version from entry_versions where entry_id = $1`,
    [entry.id],
  );
  const nextVersion = Number(nextRows[0]?.next_version ?? 1);
  const inserted = await sql<Record<string, unknown>>(
    `insert into entry_versions (entry_id, version, content_hash, skill_md, changelog)
     values ($1, $2, $3, $4, $5)
     on conflict (entry_id, content_hash) do nothing
     returning *`,
    [entry.id, nextVersion, contentHash, skillMd, changelog],
  );
  if (inserted[0]) return mapVersion(inserted[0]);
  const raced = await sql<Record<string, unknown>>(
    `select * from entry_versions where entry_id = $1 and content_hash = $2 limit 1`,
    [entry.id, contentHash],
  );
  return mapVersion(raced[0]);
}

const ready = globalThis as unknown as { skillVersionsReady?: Promise<void> };

export async function ensureSkillVersions(): Promise<void> {
  ready.skillVersionsReady ??= backfillApprovedSkillVersions()
    .then(() => undefined)
    .catch((error: unknown) => {
      ready.skillVersionsReady = undefined;
      throw error;
    });
  await ready.skillVersionsReady;
}

export async function backfillApprovedSkillVersions(): Promise<number> {
  const rows = await sql<Record<string, unknown>>(
    `select e.id, e.title, e.summary, e.body
       from entries e
      where e.status = 'approved'
        and not exists (
          select 1 from entry_versions v where v.entry_id = e.id
        )`,
  );
  for (const row of rows) {
    await snapshotEntryVersion({
      id: String(row.id),
      title: String(row.title),
      summary: String(row.summary),
      body: String(row.body),
    });
  }
  return rows.length;
}

function normalizeSelector(raw: string | null | undefined): string {
  return (raw ?? "").trim();
}

export async function resolveSkillVersion(
  entry: { id: string; slug: string; title: string; summary: string; body: string; status: string },
  selectorRaw: string | null | undefined,
): Promise<ResolvedSkill | { error: string; status: number }> {
  await ensureSkillVersions();
  if (entry.status === "approved") {
    await snapshotEntryVersion(entry);
  }
  const versions = await listEntryVersions(entry.id);
  if (versions.length === 0) {
    return { error: "Not found", status: 404 };
  }
  const refs = versions.map((row) => toRef(entry.slug, row));
  const selector = normalizeSelector(selectorRaw);
  const latest = versions[versions.length - 1];

  const finish = (row: SkillVersion, pinned: boolean): ResolvedSkill => ({
    skill_md: row.skill_md,
    version: row.version,
    version_tag: versionTag(row.version),
    content_hash: `sha256:${row.content_hash}`,
    pinned_url: pinnedSkillUrl(entry.slug, row.version),
    versions: refs,
    pinned,
  });

  if (selector === "" || selector.toLowerCase() === "latest") {
    return finish(latest, false);
  }

  const versionMatch = selector.match(/^v?([1-9][0-9]*)$/i);
  if (versionMatch) {
    const wanted = Number(versionMatch[1]);
    const found = versions.find((row) => row.version === wanted);
    if (!found) return { error: "Version not found", status: 404 };
    return finish(found, true);
  }

  const hashRaw = selector.toLowerCase().startsWith("sha256:") ? selector.slice(7) : selector;
  const hash = hashRaw.toLowerCase();
  if (!/^[0-9a-f]{7,64}$/.test(hash)) {
    return { error: "version must be latest, a version number, or a hash prefix of at least 7 hex characters", status: 400 };
  }
  const matches = versions.filter((row) => row.content_hash.startsWith(hash));
  if (matches.length === 0) return { error: "Hash not found", status: 404 };
  if (matches.length > 1) return { error: "Hash prefix is ambiguous", status: 409 };
  return finish(matches[0], true);
}

export async function latestVersionSummary(entryId: string, slug: string): Promise<{
  version: number;
  version_tag: string;
  content_hash: string;
  versions: VersionRef[];
} | null> {
  const versions = await listEntryVersions(entryId);
  if (versions.length === 0) return null;
  const latest = versions[versions.length - 1];
  return {
    version: latest.version,
    version_tag: versionTag(latest.version),
    content_hash: `sha256:${latest.content_hash}`,
    versions: versions.map((row) => toRef(slug, row)),
  };
}
