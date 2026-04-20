import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const sb = supabase();
    const { data } = await sb.from('users').select('*').eq('id', userId).single();
    return Response.json(data);
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
