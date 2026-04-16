import { verifyJwt } from './jwt';
import { supabase } from './supabase';

export async function requireUser(req: Request): Promise<string> {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) throw new Response('Unauthorized', { status: 401 });
  const token = auth.slice(7);
  const { userId } = await verifyJwt(token);

  // 토스 연동 해제/약관 철회/탈퇴 상태 확인 — 해당 사용자는 401 반환
  const sb = supabase();
  const { data: user } = await sb
    .from('users')
    .select('unlinked_at, terms_withdrawn_at, withdrawn_at')
    .eq('id', userId)
    .maybeSingle();

  if (!user) throw new Response('Unauthorized', { status: 401 });
  if (user.unlinked_at || user.terms_withdrawn_at || user.withdrawn_at) {
    throw new Response('Unauthorized', { status: 401 });
  }

  return userId;
}
