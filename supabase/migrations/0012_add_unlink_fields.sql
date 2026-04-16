-- 토스 연동 해제 콜백 처리를 위한 사용자 상태 필드

alter table users
  add column if not exists toss_user_key bigint unique,
  add column if not exists unlinked_at timestamptz,
  add column if not exists terms_withdrawn_at timestamptz,
  add column if not exists withdrawn_at timestamptz;

create index if not exists users_toss_user_key_idx on users (toss_user_key);
create index if not exists users_unlinked_at_idx on users (unlinked_at) where unlinked_at is not null;
