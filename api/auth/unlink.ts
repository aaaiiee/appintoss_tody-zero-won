import { supabase } from '../_lib/supabase';
import { parseReferrer, parseUserKey, verifyBasicAuth } from '../_lib/toss-callback';

export default async function handler(req: Request): Promise<Response> {
  // 1) Basic Auth 검증 (토스 개발자 콘솔에 등록한 값과 동일해야 함)
  if (!verifyBasicAuth(req.headers.get('authorization'), process.env.TOSS_CALLBACK_BASIC)) {
    return new Response('Unauthorized', { status: 401 });
  }

  // 2) userKey + referrer 추출 (GET 쿼리 / POST body 양쪽 지원)
  let rawUserKey: unknown = null;
  let rawReferrer: unknown = null;

  if (req.method === 'GET') {
    const url = new URL(req.url);
    rawUserKey = url.searchParams.get('userKey');
    rawReferrer = url.searchParams.get('referrer');
  } else if (req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    rawUserKey = (body as { userKey?: unknown }).userKey;
    rawReferrer = (body as { referrer?: unknown }).referrer;
  } else {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const userKey = parseUserKey(rawUserKey);
  const referrer = parseReferrer(rawReferrer);
  if (!userKey || !referrer) return new Response('Bad Request', { status: 400 });

  const sb = supabase();
  const { data: user } = await sb
    .from('users')
    .select('id')
    .eq('toss_user_key', userKey)
    .maybeSingle();

  // 이미 없는 사용자여도 200 OK (idempotent) — 재전송 대비
  if (!user) return Response.json({ ok: true, referrer, matched: false });

  const now = new Date().toISOString();

  switch (referrer) {
    case 'UNLINK':
      // 이 서비스와의 연결만 해제. 재로그인 시 복구 가능하도록 사용자 레코드는 남김.
      await sb.from('toss_tokens').delete().eq('user_id', user.id);
      await sb.from('users').update({ unlinked_at: now }).eq('id', user.id);
      break;

    case 'WITHDRAWAL_TERMS':
      // 약관 철회: 로그인 서비스 자체를 사용 불가. 토큰은 삭제.
      await sb.from('toss_tokens').delete().eq('user_id', user.id);
      await sb.from('users').update({ terms_withdrawn_at: now }).eq('id', user.id);
      break;

    case 'WITHDRAWAL_TOSS':
      // 토스 회원 탈퇴: 개인정보보호법 대응 — 사용자 데이터 완전 삭제
      // users CASCADE로 toss_tokens, checkins, rooms_members, points 등 자동 삭제
      await sb.from('users').delete().eq('id', user.id);
      break;
  }

  return Response.json({ ok: true, referrer, matched: true });
}
