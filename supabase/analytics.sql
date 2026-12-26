-- Ritik's portfolio · anonymous visit analytics (run once in Supabase → SQL Editor). Safe to run again.
-- Stores only: a random per-visit id, an event name and a time. No names, emails, IPs or devices beyond "phone"/"desktop".

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session text not null check (char_length(session) between 8 and 40),
  event text not null check (event ~ '^[a-z0-9:_-]{1,32}$')
);
alter table public.events enable row level security;
drop policy if exists "anyone can log an event" on public.events;
create policy "anyone can log an event" on public.events for insert to anon, authenticated with check (true);
grant insert (session, event) on public.events to anon, authenticated;   -- write-only: nobody can read rows through the website

-- at most 300 events a minute across the whole site
create or replace function public.events_throttle() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.events where created_at > now() - interval '1 minute') >= 300 then return null; end if;
  return new;
end $$;
drop trigger if exists events_throttle on public.events;
create trigger events_throttle before insert on public.events for each row execute function public.events_throttle();

-- the dashboard reads only totals: how many visits reached each step
create or replace function public.funnel(days int default 30) returns table(event text, visits bigint)
language sql stable security definer set search_path = public as $$
  select e.event, count(distinct e.session) from public.events e
  where e.created_at > now() - make_interval(days => least(greatest(days, 1), 3650))
  group by e.event;
$$;
revoke all on function public.funnel(int) from public;
grant execute on function public.funnel(int) to anon, authenticated;

notify pgrst, 'reload schema';
