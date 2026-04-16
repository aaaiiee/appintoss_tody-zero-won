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
