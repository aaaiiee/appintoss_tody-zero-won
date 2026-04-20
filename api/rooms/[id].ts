import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

function todayKST(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

async function handler(
  req: Request,
  ctx: { params: { id: string } }
): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const roomId = ctx.params.id;

    const { data: membership } = await sb
      .from('room_members')
      .select('*')
      .eq('room_id', roomId)
      .eq('user_id', userId)
      .maybeSingle();
    if (!membership) return new Response('Forbidden', { status: 403 });

    const { data: room } = await sb.from('rooms').select('*').eq('id', roomId).single();
    const { data: members } = await sb
      .from('room_members')
      .select('user_id, users(id, nickname, current_streak, character_name)')
      .eq('room_id', roomId);

    const memberIds = members?.map((m: any) => m.user_id) ?? [];
    const today = todayKST();
    const { data: todays } = await sb
      .from('checkins')
      .select('user_id, status, diary, photo_url')
      .in('user_id', memberIds)
      .eq('date', today);

    return Response.json({ room, members, todays });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
