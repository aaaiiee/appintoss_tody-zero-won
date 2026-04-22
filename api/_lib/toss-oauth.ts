import { readFileSync } from 'node:fs';
import { Agent } from 'undici';
import { decryptOptional } from './decrypt';

const TOSS_API_BASE = process.env.TOSS_API_BASE_URL ?? 'https://apps-in-toss-api.toss.im';

export type TossTokens = {
  accessToken: string;
  refreshToken: string;
  tossCi: string;
  nickname: string;
  userKey: number;
};

/** 환경변수가 파일 경로인지 PEM 본문인지 자동 판별하여 로드 */
function resolvePem(value: string | undefined, name: string): string {
  if (!value) throw new Error(`${name} not set`);
  // PEM 본문
  if (value.trim().startsWith('-----BEGIN')) return value;
  // 파일 경로 (로컬 개발용)
  if (value.startsWith('/') || value.startsWith('./')) {
    return readFileSync(value, 'utf-8');
  }
  // Base64 (Vercel 환경변수에 base64로 저장한 경우)
  try {
    const decoded = Buffer.from(value, 'base64').toString('utf-8');
    if (decoded.includes('-----BEGIN')) return decoded;
  } catch {
    /* fall through */
  }
  throw new Error(`${name} is not a valid PEM, path, or base64`);
}

/** mTLS Agent 싱글톤 */
let cachedAgent: Agent | null = null;
function getAgent(): Agent {
  if (cachedAgent) return cachedAgent;
  const cert = resolvePem(process.env.TOSS_MTLS_CERT_PEM, 'TOSS_MTLS_CERT_PEM');
  const key = resolvePem(process.env.TOSS_MTLS_KEY_PEM, 'TOSS_MTLS_KEY_PEM');
  cachedAgent = new Agent({
    connect: { cert, key, rejectUnauthorized: true },
    keepAliveTimeout: 1000,
    connections: 10,
  });
  return cachedAgent;
}

type TossResult<T> =
  | { resultType: 'SUCCESS'; success: T }
  | { resultType: 'FAIL'; fail: { errorCode: string; reason?: string } };

async function tossFetchOnce<T>(path: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${TOSS_API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      // @ts-expect-error undici Agent as dispatcher
      dispatcher: getAgent(),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Toss ${path} ${res.status}: ${text}`);
    }
    const body = (await res.json()) as TossResult<T>;
    if (body.resultType !== 'SUCCESS') {
      throw new Error(`Toss ${path} FAIL: ${JSON.stringify(body.fail ?? body)}`);
    }
    return body.success;
  } finally {
    clearTimeout(timeout);
  }
}

function isRetryableError(e: unknown): boolean {
  if (!(e instanceof Error)) return false;
  const msg = e.message.toLowerCase();
  return (
    e.name === 'AbortError' ||
    msg.includes('aborted') ||
    msg.includes('socket hang up') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed')
  );
}

async function tossFetch<T>(path: string, init: RequestInit): Promise<T> {
  try {
    return await tossFetchOnce<T>(path, init, 12000);
  } catch (e) {
    if (!isRetryableError(e)) throw e;
    // 짧은 백오프 후 1회 재시도 (콜드 스타트/일시 네트워크 오류 대비)
    await new Promise((r) => setTimeout(r, 500));
    return tossFetchOnce<T>(path, init, 12000);
  }
}

type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  scope: string;
  tokenType: string;
  expiresIn: number;
};

type LoginMeResponse = {
  userKey: number;
  scope: string;
  agreedTerms: string[];
  name?: string | null;
  ci?: string | null;
  phone?: string | null;
  email?: string | null;
  birthday?: string | null;
  gender?: string | null;
  nationality?: string | null;
};

export async function exchangeCode(
  authorizationCode: string,
  referrer: 'DEFAULT' | 'SANDBOX' = 'DEFAULT'
): Promise<TossTokens> {
  const token = await tossFetch<TokenResponse>(
    '/api-partner/v1/apps-in-toss/user/oauth2/generate-token',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ authorizationCode, referrer }),
    }
  );

  const user = await tossFetch<LoginMeResponse>(
    '/api-partner/v1/apps-in-toss/user/oauth2/login-me',
    {
      method: 'GET',
      headers: { authorization: `Bearer ${token.accessToken}` },
    }
  );

  const decryptedCi = decryptOptional(user.ci);
  const decryptedName = decryptOptional(user.name);

  // CI scope 미승인 시 userKey 기반 placeholder로 fallback.
  // toss_user_key 컬럼은 unique 보장되므로 중복 방지 문제 없음.
  const tossCi = decryptedCi ?? `uk:${user.userKey}`;

  return {
    accessToken: token.accessToken,
    refreshToken: token.refreshToken,
    tossCi,
    nickname: decryptedName ?? `무지출러${user.userKey}`,
    userKey: user.userKey,
  };
}

export async function refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
  return tossFetch<TokenResponse>(
    '/api-partner/v1/apps-in-toss/user/oauth2/refresh-token',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    }
  );
}
