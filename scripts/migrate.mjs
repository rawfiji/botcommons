import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

function renderSkillMarkdown(entry) {
  return `---
name: ${JSON.stringify(entry.title)}
description: ${JSON.stringify(entry.summary)}
---
# ${entry.title}

${entry.body}
`;
}

async function backfillApprovedSkillVersions(client) {
  const table = await client.query(`select to_regclass('public.entry_versions') as name`);
  if (!table.rows[0]?.name) return;
  const rows = await client.query(
    `select e.id, e.title, e.summary, e.body
       from entries e
      where e.status = 'approved'
        and not exists (
          select 1 from entry_versions v where v.entry_id = e.id
        )`,
  );
  for (const row of rows.rows) {
    const skillMd = renderSkillMarkdown(row);
    const contentHash = createHash("sha256").update(skillMd, "utf8").digest("hex");
    await client.query(
      `insert into entry_versions (entry_id, version, content_hash, skill_md)
       values ($1, 1, $2, $3)
       on conflict (entry_id, content_hash) do nothing`,
      [row.id, contentHash, skillMd],
    );
  }
  if (rows.rows.length > 0) {
    console.log(`migrate: backfilled ${rows.rows.length} skill versions`);
  }
}

const url = process.env.DATABASE_URL?.trim() ?? "";
const files = (await readdir("migrations").catch(() => []))
  .filter((f) => f.endsWith(".sql"))
  .sort();
if (url === "" || files.length === 0) {
  console.log("migrate: nothing to do");
  process.exit(0);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL_UNPOOLED?.trim() || url });
await client.connect();
try {
  await client.query("set lock_timeout = '60s'");
  await client.query("select pg_advisory_lock(7272741)");
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  for (const file of files.filter((f) => !done.has(f))) {
    await client.query("begin");
    try {
      await client.query(await readFile(`migrations/${file}`, "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
  await backfillApprovedSkillVersions(client);
} finally {
  await client.end();
}
