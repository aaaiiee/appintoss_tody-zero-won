export const CALLBACK_REFERRERS = ['UNLINK', 'WITHDRAWAL_TERMS', 'WITHDRAWAL_TOSS'] as const;
export type CallbackReferrer = (typeof CALLBACK_REFERRERS)[number];

export function parseReferrer(value: unknown): CallbackReferrer | null {
  if (typeof value !== 'string') return null;
  return (CALLBACK_REFERRERS as readonly string[]).includes(value)
    ? (value as CallbackReferrer)
    : null;
}

export function parseUserKey(value: unknown): number | null {
  if (value == null) return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/**
 * Basic Auth 검증.
 * - authHeader: `Authorization: Basic <base64(user:pass)>`
 * - expected: 콘솔에 등록한 평문 `user:pass` (또는 이미 base64 인코딩된 값도 지원)
 */
export function verifyBasicAuth(authHeader: string | null, expected: string | undefined): boolean {
  if (!expected) return false;
  if (!authHeader) return false;
  const prefix = 'Basic ';
  if (!authHeader.startsWith(prefix)) return false;
  const gotBase64 = authHeader.slice(prefix.length).trim();

  // 받은 값을 base64 디코딩해서 평문 user:pass 획득
  let gotPlain: string;
  try {
    gotPlain = Buffer.from(gotBase64, 'base64').toString('utf-8');
  } catch {
    return false;
  }

  // expected가 "user:pass" 평문이면 직접 비교, base64 형태면 디코딩 후 비교
  const expectedPlain = expected.includes(':')
    ? expected
    : (() => {
        try {
          return Buffer.from(expected, 'base64').toString('utf-8');
        } catch {
          return expected;
        }
      })();

  if (gotPlain.length !== expectedPlain.length) return false;
  let diff = 0;
  for (let i = 0; i < gotPlain.length; i++) {
    diff |= gotPlain.charCodeAt(i) ^ expectedPlain.charCodeAt(i);
  }
  return diff === 0;
}
