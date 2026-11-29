-- FFT BD Supabase schema
-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id) values (new.id) on conflict do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_at timestamptz not null,
  entry_fee numeric(10,2) not null default 0 check (entry_fee >= 0),
  prize_pool text,
  team_slots integer not null default 12 check (team_slots > 0),
  status text not null default 'open' check (status in ('open','full','completed')),
  created_at timestamptz not null default now()
);
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  team_name text not null,
  captain_name text not null,
  captain_uid text not null,
  captain_phone text not null,
  players jsonb not null,
  substitute text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique(tournament_id, team_name)
);
create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  team_name text not null,
  match_number integer not null check (match_number > 0),
  position integer not null check (position > 0),
  kills integer not null default 0 check (kills >= 0),
  placement_points integer not null default 0 check (placement_points >= 0),
  created_at timestamptz not null default now(),
  unique(tournament_id, match_number, team_name)
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create or replace view public.leaderboard as
select tournament_id, team_name, count(*)::integer as matches_played,
       sum(kills)::integer as kills, sum(placement_points)::integer as placement_points,
       sum(kills + placement_points)::integer as total_points
from public.match_results
group by tournament_id, team_name;

alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.registrations enable row level security;
alter table public.match_results enable row level security;
alter table public.announcements enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and is_admin = true);
$$;

drop policy if exists "profiles own read" on public.profiles;
create policy "profiles own read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "tournaments public read" on public.tournaments;
create policy "tournaments public read" on public.tournaments for select to anon, authenticated using (true);
drop policy if exists "tournaments admin all" on public.tournaments;
create policy "tournaments admin all" on public.tournaments for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "registrations own insert" on public.registrations;
create policy "registrations own insert" on public.registrations for insert to authenticated
with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "registrations own read" on public.registrations;
create policy "registrations own read" on public.registrations for select to authenticated
using (user_id = auth.uid() or public.is_admin());
drop policy if exists "registrations admin update" on public.registrations;
create policy "registrations admin update" on public.registrations for update to authenticated
using (public.is_admin()) with check (public.is_admin());
drop policy if exists "results public read" on public.match_results;
create policy "results public read" on public.match_results for select to anon, authenticated using (true);
drop policy if exists "results admin all" on public.match_results;
create policy "results admin all" on public.match_results for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "announcements public read" on public.announcements;
create policy "announcements public read" on public.announcements for select to anon, authenticated using (true);
drop policy if exists "announcements admin all" on public.announcements;
create policy "announcements admin all" on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.tournaments, public.match_results, public.announcements, public.leaderboard to anon, authenticated;
grant insert on public.registrations to authenticated;
grant select, update on public.registrations to authenticated;
grant select on public.profiles to authenticated;
grant insert, update, delete on public.tournaments, public.match_results, public.announcements to authenticated;

-- After creating your own account through the website, promote ONLY your account:
-- Replace YOUR_LOGIN_EMAIL with the email you registered:
-- update public.profiles
-- set is_admin = true
-- where id = (select id from auth.users where email = 'YOUR_LOGIN_EMAIL');
