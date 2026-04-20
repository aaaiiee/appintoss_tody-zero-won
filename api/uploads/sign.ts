import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';

async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  try {
    const userId = await requireUser(req);
    const { fileName } = await req.json();
    const path = `${userId}/${Date.now()}-${fileName}`;
    const { data } = await supabase().storage.from('checkins').createSignedUploadUrl(path);
    return Response.json({ uploadUrl: data!.signedUrl, path });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
