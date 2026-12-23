create table if not exists skill_searches (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  result_count integer not null,
  created_at timestamptz not null default now()
);

create index if not exists skill_searches_created_idx on skill_searches (created_at desc);
create index if not exists skill_searches_zero_idx on skill_searches (query, created_at desc) where result_count = 0;

create table if not exists skill_fetches (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  version integer,
  created_at timestamptz not null default now()
);

create index if not exists skill_fetches_slug_idx on skill_fetches (slug, created_at desc);
create index if not exists skill_fetches_created_idx on skill_fetches (created_at desc);

create table if not exists skill_submission_events (
  id uuid primary key default gen_random_uuid(),
  outcome text not null,
  created_at timestamptz not null default now(),
  constraint skill_submission_events_outcome_check check (outcome in ('approved', 'pending', 'blocked'))
);

create index if not exists skill_submission_events_created_idx on skill_submission_events (created_at desc);
