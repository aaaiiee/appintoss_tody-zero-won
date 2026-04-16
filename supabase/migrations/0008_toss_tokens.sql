create table toss_tokens (
  user_id uuid primary key references users(id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table toss_tokens enable row level security;
-- service_role 외 접근 차단 (정책 미정의 = 차단)
