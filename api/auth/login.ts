import type { VercelRequest, VercelResponse } from '@vercel/node';
import { exchangeCode } from '../_lib/toss-oauth';
import { supabase } from '../_lib/supabase';
import { signJwt } from '../_lib/jwt';
import { handlePreflight } from '../_lib/cors';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const code: string | undefined = body?.code;
  const referrer: string | undefined = body?.referrer;

  if (!code) return res.status(400).send('code required');

  const trace: Record<string, unknown> = { step: 'start' };
  try {
    trace.step = 'exchangeCode';
    const tokens = await exchangeCode(code, referrer === 'SANDBOX' ? 'SANDBOX' : 'DEFAULT');
    trace.userKey = tokens.userKey;
    trace.tossCi = tokens.tossCi;

    trace.step = 'supabase.select';
    const sb = supabase();
    const selectByKey = await sb
      .from('users')
      .select('*')
      .eq('toss_user_key', tokens.userKey)
      .maybeSingle();
    if (selectByKey.error) {
      throw new Error(`select by userKey failed: ${selectByKey.error.message}`);
    }
    let user = selectByKey.data;

    // toss_user_key로 못 찾으면 toss_ci로 한 번 더 시도 (레거시 호환)
    if (!user) {
      const selectByCi = await sb
        .from('users')
        .select('*')
        .eq('toss_ci', tokens.tossCi)
        .maybeSingle();
      if (selectByCi.error) {
        throw new Error(`select by ci failed: ${selectByCi.error.message}`);
      }
      user = selectByCi.data;
    }

    if (!user) {
      trace.step = 'supabase.insert';
      const ins = await sb
        .from('users')
        .insert({
          toss_ci: tokens.tossCi,
          toss_user_key: tokens.userKey,
          nickname: tokens.nickname,
        })
        .select()
        .single();
      if (ins.error || !ins.data) {
        throw new Error(`insert failed: ${ins.error?.message ?? 'no data'}`);
      }
      user = ins.data;
    } else {
      trace.step = 'supabase.update';
      const upd = await sb
        .from('users')
        .update({
          toss_user_key: tokens.userKey,
          unlinked_at: null,
          terms_withdrawn_at: null,
        })
        .eq('id', user.id);
      if (upd.error) {
        throw new Error(`update failed: ${upd.error.message}`);
      }
    }

    trace.step = 'toss_tokens.upsert';
    trace.userId = user.id;
    const tok = await sb.from('toss_tokens').upsert({
      user_id: user.id,
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
    if (tok.error) {
      throw new Error(`toss_tokens upsert failed: ${tok.error.message}`);
    }

    trace.step = 'signJwt';
    const token = await signJwt({ userId: user.id });

    return res.status(200).json({
      token,
      user: { id: user.id, nickname: user.nickname },
    });
  } catch (e) {
    console.error('[login] trace:', trace, 'error:', e);
    const message = e instanceof Error ? e.message : 'internal';
    return res.status(500).json({ error: message, trace });
  }
}
