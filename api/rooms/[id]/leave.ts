import { requireUser } from '../../_lib/auth-middleware';
import { webAdapter } from '../../_lib/adapter';
import { supabase } from '../../_lib/supabase';

async function handler(
  req: Request,
  ctx: { params: { id: string } }
): Promise<Response> {
  if (req.method !== 'DELETE') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const roomId = ctx.params.id;

    await sb.from('room_members').delete().eq('room_id', roomId).eq('user_id', userId);

    const { count } = await sb
      .from('room_members')
      .select('*', { count: 'exact', head: true })
      .eq('room_id', roomId);
    if (count === 0) {
      await sb.from('rooms').delete().eq('id', roomId);
    } else {
      const { data: room } = await sb
        .from('rooms')
        .select('owner_id')
        .eq('id', roomId)
        .single();
      if (room?.owner_id === userId) {
        const { data: oldest } = await sb
          .from('room_members')
          .select('user_id')
          .eq('room_id', roomId)
          .order('joined_at')
          .limit(1)
          .single();
        if (oldest)
          await sb.from('rooms').update({ owner_id: oldest.user_id }).eq('id', roomId);
      }
    }
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
