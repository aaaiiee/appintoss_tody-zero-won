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
