-- MNÉMOSYNE: run once in the Supabase SQL editor (EU region project).
create table memories (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(text) between 3 and 280),
  author text check (author is null or char_length(author) <= 40),
  source text not null default 'web' check (source in ('web','mcp')),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table page_views (
  path text not null,
  day date not null,
  count integer not null default 0,
  primary key (path, day)
);
create or replace function hit(p_path text) returns void language sql as $$
  insert into page_views(path, day, count) values (p_path, current_date, 1)
  on conflict (path, day) do update set count = page_views.count + 1;
$$;
alter table memories enable row level security;   -- no policies: only the service role can access
alter table page_views enable row level security;

-- Moderation: hide a memory without deleting it
-- update memories set hidden = true where id = '...';
-- Deletion on request (RGPD):
-- delete from memories where id = '...';
