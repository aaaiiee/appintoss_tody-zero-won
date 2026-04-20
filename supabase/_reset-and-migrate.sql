-- ========== RESET (기존 오브젝트 전체 삭제) ==========
-- cron job 먼저 제거
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule('exemption-refill-weekly');
  end if;
exception when others then null;
end $$;

-- Functions
drop function if exists add_points(uuid, int) cascade;

-- Tables (역순으로 삭제, cascade로 FK/정책 모두 제거)
drop table if exists push_tokens cascade;
drop table if exists ad_views cascade;
drop table if exists point_transactions cascade;
drop table if exists checkins cascade;
drop table if exists room_members cascade;
drop table if exists rooms cascade;
drop table if exists toss_tokens cascade;
drop table if exists users cascade;

-- Types
drop type if exists ad_type cascade;
drop type if exists point_source cascade;
drop type if exists checkin_status cascade;


-- ========== 0001_init_users.sql ==========
create extension if not exists "uuid-ossp";

create table users (
  id uuid primary key default uuid_generate_v4(),
  toss_ci text unique not null,
  nickname text not null,
  character_level int not null default 1,
  character_name text not null default '꼬물이',
  total_points int not null default 0,
  exemption_tickets int not null default 1,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_checkin_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index users_streak_idx on users (current_streak desc);
create index users_toss_ci_idx on users (toss_ci);


-- ========== 0002_init_rooms.sql ==========
create table rooms (
  id uuid primary key default uuid_generate_v4(),
  name text not null check (char_length(name) <= 20),
  invite_code text unique not null,
  owner_id uuid not null references users(id) on delete cascade,
  max_members int not null default 8,
  created_at timestamptz not null default now()
);

create table room_members (
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index room_members_room_idx on room_members(room_id);
create index room_members_user_idx on room_members(user_id);
create index rooms_invite_code_idx on rooms(invite_code);


-- ========== 0003_init_checkins.sql ==========
create type checkin_status as enum ('success', 'exemption', 'failed');

create table checkins (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  date date not null,
  status checkin_status not null,
  photo_url text,
  diary text check (char_length(diary) <= 100),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index checkins_user_date_idx on checkins(user_id, date desc);


-- ========== 0004_init_points.sql ==========
create type point_source as enum ('daily_success', 'ad_reward', 'signup_bonus', 'streak_bonus');

create table point_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  amount int not null,
  source point_source not null,
  toss_payout_id text,
  created_at timestamptz not null default now()
);

create index point_tx_user_idx on point_transactions(user_id, created_at desc);


-- ========== 0005_init_ads.sql ==========
create type ad_type as enum ('rewarded');

create table ad_views (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  ad_type ad_type not null,
  view_date date not null,
  points_granted int not null,
  created_at timestamptz not null default now(),
  unique (user_id, view_date)
);


-- ========== 0006_rls_policies.sql ==========
alter table users enable row level security;
alter table rooms enable row level security;
alter table room_members enable row level security;
alter table checkins enable row level security;
alter table point_transactions enable row level security;
alter table ad_views enable row level security;

create policy users_select_self on users
  for select using (auth.uid()::text = id::text);

create policy rooms_select_member on rooms
  for select using (
    exists (
      select 1 from room_members
      where room_members.room_id = rooms.id
      and room_members.user_id::text = auth.uid()::text
    )
  );

create policy room_members_select_member on room_members
  for select using (
    exists (
      select 1 from room_members rm2
      where rm2.room_id = room_members.room_id
      and rm2.user_id::text = auth.uid()::text
    )
  );

create policy checkins_select_room_mate on checkins
  for select using (
    user_id::text = auth.uid()::text
    or exists (
      select 1 from room_members rm
      where rm.user_id = checkins.user_id
      and rm.room_id in (
        select room_id from room_members where user_id::text = auth.uid()::text
      )
    )
  );

create policy point_tx_select_self on point_transactions
  for select using (user_id::text = auth.uid()::text);

create policy ad_views_select_self on ad_views
  for select using (user_id::text = auth.uid()::text);


-- ========== 0008_toss_tokens.sql ==========
create table toss_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table toss_tokens enable row level security;


-- ========== 0009_add_points_rpc.sql ==========
create or replace function add_points(p_user uuid, p_amount int)
returns void as $$
  update users set total_points = total_points + p_amount, updated_at = now()
  where id = p_user;
$$ language sql security definer;


-- ========== 0010_exemption_refill_cron.sql ==========
create extension if not exists pg_cron;

select cron.schedule(
  'exemption-refill-weekly',
  '0 15 * * 0',
  $$ update users set exemption_tickets = least(exemption_tickets + 1, 3); $$
);


-- ========== 0011_push_tokens.sql ==========
create table push_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  token text not null,
  updated_at timestamptz not null default now()
);
alter table push_tokens enable row level security;


-- ========== 0012_add_unlink_fields.sql ==========
alter table users
  add column if not exists toss_user_key bigint unique,
  add column if not exists unlinked_at timestamptz,
  add column if not exists terms_withdrawn_at timestamptz,
  add column if not exists withdrawn_at timestamptz;

create index if not exists users_toss_user_key_idx on users (toss_user_key);
create index if not exists users_unlinked_at_idx on users (unlinked_at) where unlinked_at is not null;
