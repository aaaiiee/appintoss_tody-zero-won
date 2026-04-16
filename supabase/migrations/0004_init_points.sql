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
