-- Community forum. Run once in the Supabase SQL editor, or with `supabase db push`.
-- Design: the browser never writes. Every write goes through the site's server actions, which apply
-- the language, link and rate-limit rules and then use the service role key. Row level security is
-- switched on for every table, with read-only policies for the public data and none for writing.

create table public.forum_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 3 and 24),
  -- Private. Never shown to other members. Used only to contact the member about their account or a report.
  full_name text check (char_length(full_name) <= 80),
  phone text check (char_length(phone) <= 25),
  -- Set by hand for the owner, see the README. There is no policy that lets anyone change it.
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index forum_profiles_name_key on public.forum_profiles (lower(display_name));

create table public.forum_threads (
  id uuid primary key default gen_random_uuid(),
  model_id text not null,
  author_id uuid not null references public.forum_profiles (id) on delete cascade,
  title text not null check (char_length(title) between 8 and 120),
  body text not null check (char_length(body) between 20 and 4000),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);
create index forum_threads_model_idx on public.forum_threads (model_id, created_at desc);
create index forum_threads_author_idx on public.forum_threads (author_id, created_at desc);

-- "target" is a thread id, or "known:<model>:<key>" for a known problem listed by the shop.
create table public.forum_comments (
  id uuid primary key default gen_random_uuid(),
  target text not null,
  author_id uuid not null references public.forum_profiles (id) on delete cascade,
  body text not null check (char_length(body) between 2 and 2000),
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);
create index forum_comments_target_idx on public.forum_comments (target, created_at);
create index forum_comments_author_idx on public.forum_comments (author_id, created_at desc);

-- "I have this too".
create table public.forum_same (
  target text not null,
  user_id uuid not null references public.forum_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (target, user_id)
);

create table public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('thread', 'comment', 'known')),
  ref text not null,
  path text not null,
  reason text not null,
  details text not null default '' check (char_length(details) <= 1500),
  reporter_id uuid references public.forum_profiles (id) on delete set null,
  contact text check (char_length(contact) <= 254),
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index forum_reports_status_idx on public.forum_reports (status, created_at desc);

-- A profile for every new account.
create function public.forum_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare wanted text := left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 24);
begin
  if char_length(wanted) < 3 then wanted := 'member-' || left(replace(new.id::text, '-', ''), 6); end if;
  begin
    insert into public.forum_profiles (id, display_name, full_name, phone)
    values (new.id, wanted, left(new.raw_user_meta_data ->> 'full_name', 80), left(new.raw_user_meta_data ->> 'phone', 25));
  exception when unique_violation then
    insert into public.forum_profiles (id, display_name, full_name, phone)
    values (new.id, left(wanted, 17) || '-' || left(replace(new.id::text, '-', ''), 6),
            left(new.raw_user_meta_data ->> 'full_name', 80), left(new.raw_user_meta_data ->> 'phone', 25));
  end;
  return new;
end $$;
create trigger forum_on_auth_user_created after insert on auth.users
  for each row execute function public.forum_handle_new_user();

-- Deleting a thread also deletes what hangs off it (comments and "I have this too" are keyed by text, not a foreign key).
create function public.forum_thread_cleanup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.forum_comments where target = old.id::text;
  delete from public.forum_same where target = old.id::text;
  return old;
end $$;
create trigger forum_threads_cleanup after delete on public.forum_threads
  for each row execute function public.forum_thread_cleanup();

create function public.forum_thread_counts() returns table (model_id text, total bigint)
language sql stable set search_path = public as $$
  select model_id, count(*) from public.forum_threads where status = 'visible' group by model_id
$$;

-- Row level security: on everywhere. The public may read what is visible. Nobody writes from the browser.
alter table public.forum_profiles enable row level security;
alter table public.forum_threads enable row level security;
alter table public.forum_comments enable row level security;
alter table public.forum_same enable row level security;
alter table public.forum_reports enable row level security;

create policy "profiles are public" on public.forum_profiles for select using (true);
create policy "visible threads are public" on public.forum_threads for select using (status = 'visible');
create policy "visible comments are public" on public.forum_comments for select using (status = 'visible');
-- forum_same and forum_reports have no policy at all, so only the server (service role) can read them.

revoke all on public.forum_profiles, public.forum_threads, public.forum_comments, public.forum_same, public.forum_reports from anon, authenticated;
grant select on public.forum_threads, public.forum_comments to anon, authenticated;
-- Profiles: only the public columns. full_name and phone are private and never readable with the public key.
grant select (id, display_name, is_admin, created_at) on public.forum_profiles to anon, authenticated;
revoke all on function public.forum_thread_counts() from public, anon, authenticated;

-- The server (service role) does all the writing.
grant all on public.forum_profiles, public.forum_threads, public.forum_comments, public.forum_same, public.forum_reports to service_role;
grant execute on function public.forum_thread_counts() to service_role;
