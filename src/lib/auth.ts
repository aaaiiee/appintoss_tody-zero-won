import { loadAppLogin } from './toss-sdk';
import { api } from './api';
import { useAuth } from '../stores/auth-store';

function isBrowserDev(): boolean {
  return import.meta.env.DEV && typeof window !== 'undefined';
}

function isBridgeUnavailableError(e: unknown): boolean {
  if (!(e instanceof Error)) return false;
  return /ReactNativeWebView|__GRANITE_NATIVE_EMITTER|is not available/i.test(e.message);
}

function useMockAuth() {
  useAuth.getState().setAuth('mock-token', { id: 'mock', nickname: '테스터' });
}

export async function login() {
  let authorizationCode: string;
  let referrer: 'DEFAULT' | 'SANDBOX' = 'DEFAULT';
  try {
    const appLogin = await loadAppLogin();
    const result = await appLogin();
    authorizationCode = result.authorizationCode;
    referrer = result.referrer;
  } catch (e) {
    if (isBridgeUnavailableError(e)) {
      if (isBrowserDev()) {
        useMockAuth();
        return;
      }
      throw new Error('토스 앱에서 실행해주세요');
    }
    throw e;
  }

  try {
    const { token, user } = await api<{ token: string; user: { id: string; nickname: string } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ code: authorizationCode, referrer }),
      }
    );
    useAuth.getState().setAuth(token, user);
  } catch (e) {
    // dev 환경에서 서버 미실행/CORS 등으로 fetch 실패 시 mock 폴백
    if (isBrowserDev()) {
      console.warn('Dev: server unreachable, using mock auth', e);
      useMockAuth();
      return;
    }
    throw e;
  }
}
