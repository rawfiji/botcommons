create table if not exists skill_reports (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references entries(id) on delete cascade,
  slug text not null,
  reason text not null,
  reporter_hash text not null,
  dismissed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists skill_reports_dedupe_idx on skill_reports (entry_id, reporter_hash);
