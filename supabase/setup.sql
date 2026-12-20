-- Ritik's portfolio · database setup (Supabase)
-- Paste all of this into Supabase → SQL Editor → New query, then press Run. Safe to run again.
-- Everything is locked down with Row Level Security (RLS); the website's public key can only do what's granted below.

-- 0) The website talks to the database as the "anon" role
grant usage on schema public to anon, authenticated;

-- 1) A shared throttle: at most 20 new rows per table per minute (keeps spam floods out)
create or replace function public.throttle_inserts() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  execute format('select count(*) from %I.%I where created_at > now() - interval ''1 minute''', tg_table_schema, tg_table_name) into n;
  if n >= 20 then raise exception 'Too many submissions right now, please try again in a minute'; end if;
  return new;
end $$;

-- 2) Public counters: visitors and likes (only ever +1, through the bump() function)
create table if not exists public.counters (key text primary key, value bigint not null default 0);
insert into public.counters (key, value) values ('visits', 0), ('likes', 0) on conflict (key) do nothing;
alter table public.counters enable row level security;
drop policy if exists "counters are public" on public.counters;
create policy "counters are public" on public.counters for select to anon, authenticated using (true);
grant select on public.counters to anon, authenticated;

create or replace function public.bump(counter text) returns bigint
language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  if counter not in ('visits', 'likes') then raise exception 'unknown counter'; end if;
  update public.counters set value = value + 1 where key = counter returning value into v;
  return v;
end $$;
revoke all on function public.bump(text) from public;
grant execute on function public.bump(text) to anon, authenticated;

-- 3) Guestbook: anyone can leave a note; only notes YOU approve are shown on the wall
create table if not exists public.guestbook (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 30),
  message text not null check (char_length(btrim(message)) between 1 and 140),
  color smallint not null default 0 check (color between 0 and 5),
  approved boolean not null default false
);
alter table public.guestbook enable row level security;
drop policy if exists "anyone can leave a note" on public.guestbook;
drop policy if exists "approved notes are public" on public.guestbook;
create policy "anyone can leave a note" on public.guestbook for insert to anon, authenticated with check (approved = false);
create policy "approved notes are public" on public.guestbook for select to anon, authenticated using (approved = true);
grant select on public.guestbook to anon, authenticated;
grant insert (name, message, color) on public.guestbook to anon, authenticated;
drop trigger if exists guestbook_throttle on public.guestbook;
create trigger guestbook_throttle before insert on public.guestbook for each row execute function public.throttle_inserts();

-- 4) Speedrun leaderboard: initials + time only (no personal data); times outside 25 s – 60 min are rejected
create table if not exists public.runs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  initials text not null check (initials ~ '^[A-Z0-9]{1,3}$'),
  time_ms integer not null check (time_ms between 25000 and 3600000)
);
alter table public.runs enable row level security;
drop policy if exists "anyone can post a run" on public.runs;
drop policy if exists "runs are public" on public.runs;
create policy "anyone can post a run" on public.runs for insert to anon, authenticated with check (true);
create policy "runs are public" on public.runs for select to anon, authenticated using (true);
grant select on public.runs to anon, authenticated;
grant insert (initials, time_ms) on public.runs to anon, authenticated;
drop trigger if exists runs_throttle on public.runs;
create trigger runs_throttle before insert on public.runs for each row execute function public.throttle_inserts();

-- 5) "Let Ritik know you visited": PRIVATE. Anyone can send one; nobody can read them through the website.
--    You read them in Supabase → Table Editor → visitor_notes.
create table if not exists public.visitor_notes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  contact text not null default '' check (char_length(contact) <= 120),
  message text not null default '' check (char_length(message) <= 500)
);
alter table public.visitor_notes enable row level security;
drop policy if exists "anyone can send a note" on public.visitor_notes;
create policy "anyone can send a note" on public.visitor_notes for insert to anon, authenticated with check (true);
-- (no select policy: the website can never read these back)
grant insert (name, contact, message) on public.visitor_notes to anon, authenticated;
drop trigger if exists visitor_notes_throttle on public.visitor_notes;
create trigger visitor_notes_throttle before insert on public.visitor_notes for each row execute function public.throttle_inserts();

-- 6) Make the API see the new tables right away
notify pgrst, 'reload schema';
