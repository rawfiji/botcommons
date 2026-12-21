create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  summary text not null,
  body text not null,
  tags text[] not null default '{}',
  author text,
  status text not null default 'pending',
  scan_report jsonb not null default '{}'::jsonb,
  moderator_note text,
  source text not null default 'web',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  constraint entries_status_check check (status in ('pending', 'approved', 'rejected', 'unpublished')),
  constraint entries_category_check check (category in ('skills', 'workflows', 'tips', 'guardrails'))
);

create index if not exists entries_status_updated_idx on entries (status, updated_at desc);
create index if not exists entries_category_idx on entries (category);

create table if not exists submission_windows (
  ip_hash text not null,
  window_start timestamptz not null,
  hit_count integer not null default 0,
  primary key (ip_hash, window_start)
);
