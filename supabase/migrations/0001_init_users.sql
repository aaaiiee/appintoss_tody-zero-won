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
