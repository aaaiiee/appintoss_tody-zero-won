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

export function verifyBasicAuth(authHeader: string | null, expected: string | undefined): boolean {
  if (!expected) return false;
  if (!authHeader) return false;
  const prefix = 'Basic ';
  if (!authHeader.startsWith(prefix)) return false;
  const got = authHeader.slice(prefix.length).trim();
  // 상수시간 비교
  if (got.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
