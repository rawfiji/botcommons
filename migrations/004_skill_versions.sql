create table if not exists entry_versions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references entries(id) on delete cascade,
  version integer not null,
  content_hash text not null,
  skill_md text not null,
  created_at timestamptz not null default now(),
  constraint entry_versions_version_positive check (version >= 1),
  constraint entry_versions_entry_version_key unique (entry_id, version),
  constraint entry_versions_entry_hash_key unique (entry_id, content_hash)
);

create index if not exists entry_versions_entry_id_idx on entry_versions (entry_id, version desc);
