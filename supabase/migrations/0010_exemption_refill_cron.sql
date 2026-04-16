create extension if not exists pg_cron;

select cron.schedule(
  'exemption-refill-weekly',
  '0 15 * * 0',  -- KST 월 00:00 = UTC 일 15:00
  $$ update users set exemption_tickets = least(exemption_tickets + 1, 3); $$
);
