import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabase } from '../_lib/supabase';
import { parseReferrer, parseUserKey, verifyBasicAuth } from '../_lib/toss-callback';
import { handlePreflight } from '../_lib/cors';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  // 1) Basic Auth 검증 (토스 개발자 콘솔에 등록한 값과 동일해야 함)
  const authHeader =
    (req.headers['authorization'] as string | undefined) ?? null;
  if (!verifyBasicAuth(authHeader, process.env.TOSS_CALLBACK_BASIC)) {
    return res.status(401).send('Unauthorized');
  }

  // 2) userKey + referrer 추출 (GET 쿼리 / POST body 양쪽 지원)
  let rawUserKey: unknown = null;
  let rawReferrer: unknown = null;

  if (req.method === 'GET') {
    rawUserKey = req.query.userKey;
    rawReferrer = req.query.referrer;
  } else if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
    rawUserKey = (body as { userKey?: unknown }).userKey;
    rawReferrer = (body as { referrer?: unknown }).referrer;
  } else {
    return res.status(405).send('Method Not Allowed');
  }

  const userKey = parseUserKey(rawUserKey);
  const referrer = parseReferrer(rawReferrer);
  if (!userKey || !referrer) return res.status(400).send('Bad Request');

  try {
    const sb = supabase();
    const { data: user } = await sb
      .from('users')
      .select('id')
      .eq('toss_user_key', userKey)
      .maybeSingle();

    // 이미 없는 사용자여도 200 OK (idempotent) — 재전송 대비
    if (!user) return res.status(200).json({ ok: true, referrer, matched: false });

    const now = new Date().toISOString();

    switch (referrer) {
      case 'UNLINK':
        await sb.from('toss_tokens').delete().eq('user_id', user.id);
        await sb.from('users').update({ unlinked_at: now }).eq('id', user.id);
        break;
      case 'WITHDRAWAL_TERMS':
        await sb.from('toss_tokens').delete().eq('user_id', user.id);
        await sb.from('users').update({ terms_withdrawn_at: now }).eq('id', user.id);
        break;
      case 'WITHDRAWAL_TOSS':
        await sb.from('users').delete().eq('id', user.id);
        break;
    }

    return res.status(200).json({ ok: true, referrer, matched: true });
  } catch (e) {
    console.error('unlink error:', e);
    const message = e instanceof Error ? e.message : 'internal';
    return res.status(500).json({ error: message });
  }
}
