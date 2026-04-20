import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();

    const { data: top } = await sb
      .from('users')
      .select('id, nickname, current_streak, character_name')
      .order('current_streak', { ascending: false })
      .limit(100);

    const { data: me } = await sb
      .from('users')
      .select('current_streak')
      .eq('id', userId)
      .single();
    const { count: better } = await sb
      .from('users')
      .select('*', { count: 'exact', head: true })
      .gt('current_streak', me!.current_streak);
    const myRank = (better ?? 0) + 1;

    return Response.json({ top, myRank });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
