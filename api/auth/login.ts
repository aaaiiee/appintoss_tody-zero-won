import { exchangeCode } from '../_lib/toss-oauth';
import { supabase } from '../_lib/supabase';
import { signJwt } from '../_lib/jwt';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

  const { code } = await req.json();
  if (!code) return new Response('code required', { status: 400 });

  const tokens = await exchangeCode(code);
  const sb = supabase();

  const { data: existing } = await sb
    .from('users')
    .select('*')
    .eq('toss_ci', tokens.tossCi)
    .maybeSingle();

  let user = existing;
  if (!user) {
    const ins = await sb
      .from('users')
      .insert({
        toss_ci: tokens.tossCi,
        toss_user_key: tokens.userKey,
        nickname: tokens.nickname,
      })
      .select()
      .single();
    user = ins.data;
  } else {
    // 재로그인 — userKey 최신화 + unlink 상태 초기화 (재연동)
    await sb
      .from('users')
      .update({
        toss_user_key: tokens.userKey,
        unlinked_at: null,
        terms_withdrawn_at: null,
      })
      .eq('id', user.id);
  }

  await sb.from('toss_tokens').upsert({
    user_id: user!.id,
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });

  const token = await signJwt({ userId: user!.id });
  return Response.json({ token, user: { id: user!.id, nickname: user!.nickname } });
}
