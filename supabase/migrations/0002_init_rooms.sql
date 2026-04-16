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
