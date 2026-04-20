import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const today = todayKST();

    const { error } = await sb.from('ad_views').insert({
      user_id: userId,
      ad_type: 'rewarded',
      view_date: today,
      points_granted: 5,
    });
    if (error?.code === '23505')
      return new Response('Already claimed today', { status: 409 });
    if (error) throw error;

    await sb.rpc('add_points', { p_user: userId, p_amount: 5 });
    await sb
      .from('point_transactions')
      .insert({ user_id: userId, amount: 5, source: 'ad_reward' });

    return Response.json({ pointsEarned: 5 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
