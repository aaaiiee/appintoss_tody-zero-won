create table push_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  token text not null,
  updated_at timestamptz not null default now()
);
alter table push_tokens enable row level security;
