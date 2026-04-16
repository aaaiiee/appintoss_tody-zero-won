import { supabase } from '../_lib/supabase';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  const { tossCi, referrer } = await req.json();
  if (!tossCi) return new Response('tossCi required', { status: 400 });

  const sb = supabase();
  const { data: user } = await sb.from('users').select('id').eq('toss_ci', tossCi).maybeSingle();
  if (!user) return Response.json({ ok: true });

  await sb.from('toss_tokens').delete().eq('user_id', user.id);
  return Response.json({ ok: true, referrer });
}
