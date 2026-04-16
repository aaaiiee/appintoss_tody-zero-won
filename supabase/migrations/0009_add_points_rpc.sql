create or replace function add_points(p_user uuid, p_amount int)
returns void as $$
  update users set total_points = total_points + p_amount, updated_at = now()
  where id = p_user;
$$ language sql security definer;
