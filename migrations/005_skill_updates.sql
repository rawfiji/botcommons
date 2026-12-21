alter table entries add column if not exists updates_slug text;
alter table entries add column if not exists changelog text;

alter table entry_versions add column if not exists changelog text;

create index if not exists entries_updates_slug_idx on entries (updates_slug);
