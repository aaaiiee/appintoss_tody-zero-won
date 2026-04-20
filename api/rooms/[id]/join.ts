import { requireUser } from '../../_lib/auth-middleware';
import { webAdapter } from '../../_lib/adapter';
import { supabase } from '../../_lib/supabase';

async function handler(
  req: Request,
  _ctx: { params: { id: string } }
): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const { invite_code } = await req.json();

    const { data: room } = await sb
      .from('rooms')
      .select('*')
      .eq('invite_code', invite_code)
      .maybeSingle();
    if (!room) return new Response('Invalid invite', { status: 404 });

    const { count } = await sb
      .from('room_members')
      .select('*', { count: 'exact', head: true })
      .eq('room_id', room.id);
    if ((count ?? 0) >= room.max_members)
      return new Response('Room full', { status: 409 });

    const { error } = await sb
      .from('room_members')
      .insert({ room_id: room.id, user_id: userId });
    if (error?.code === '23505')
      return new Response('Already member', { status: 409 });
    if (error) throw error;

    return Response.json({ roomId: room.id });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
