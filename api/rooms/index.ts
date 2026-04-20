import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

function genCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

async function handler(req: Request): Promise<Response> {
  try {
    const userId = await requireUser(req);
    const sb = supabase();

    if (req.method === 'POST') {
      const { name } = await req.json();
      if (!name || name.length > 20) return new Response('invalid name', { status: 400 });
      const room = await sb
        .from('rooms')
        .insert({ name, invite_code: genCode(), owner_id: userId })
        .select()
        .single();
      await sb.from('room_members').insert({ room_id: room.data!.id, user_id: userId });
      return Response.json(room.data);
    }

    if (req.method === 'GET') {
      const { data } = await sb
        .from('room_members')
        .select('rooms(*)')
        .eq('user_id', userId);
      return Response.json(data?.map((r: any) => r.rooms) ?? []);
    }

    return new Response('Method Not Allowed', { status: 405 });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
