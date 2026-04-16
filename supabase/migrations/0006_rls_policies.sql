alter table users enable row level security;
alter table rooms enable row level security;
alter table room_members enable row level security;
alter table checkins enable row level security;
alter table point_transactions enable row level security;
alter table ad_views enable row level security;

-- 모든 INSERT/UPDATE/DELETE는 service_role(서버)만
-- SELECT는 본인 + 같은 방 멤버까지 허용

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
