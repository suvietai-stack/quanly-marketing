-- Base AI Guardian: private server-side error queue.
-- Apply to the Base Supabase project only after review, never to unrelated projects.
create table if not exists public.base_guardian_errors (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null check (length(fingerprint) between 8 and 120),
  kind text not null check (kind in ('javascript','promise','manual')),
  route text not null default '/' check (length(route) <= 160),
  error_code text not null default 'unknown' check (length(error_code) <= 80),
  message text not null default '' check (length(message) <= 350),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'new' check (status in ('new','analyzing','analyzed','fixing','resolved','failed')),
  severity text not null default 'normal' check (severity in ('normal','high','critical')),
  analysis text,
  occurrences integer not null default 1 check (occurrences > 0),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  last_notified_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists idx_base_guardian_status on public.base_guardian_errors(status, last_seen desc);
create unique index if not exists idx_base_guardian_fingerprint on public.base_guardian_errors(fingerprint);

alter table public.base_guardian_errors enable row level security;
revoke all on public.base_guardian_errors from anon, authenticated;
-- All operations go through authenticated server routes with service role.
-- No browser-side select/insert/update policies are granted.
