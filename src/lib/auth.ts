import { loadAppLogin } from './toss-sdk';
import { api } from './api';
import { useAuth } from '../stores/auth-store';

function isBrowserDev(): boolean {
  return import.meta.env.DEV && typeof window !== 'undefined';
}

export async function login() {
  let appLogin: Awaited<ReturnType<typeof loadAppLogin>> = null;
  try {
    appLogin = await loadAppLogin();
  } catch {
    // SDK not available outside Toss WebView
  }
  if (!appLogin) {
    if (isBrowserDev()) {
      useAuth.getState().setAuth('mock-token', { id: 'mock', nickname: '테스터' });
      return;
    }
    throw new Error('토스 앱에서 실행해주세요');
  }
  const { authorizationCode } = await appLogin();
  const { token, user } = await api<{ token: string; user: { id: string; nickname: string } }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ code: authorizationCode }),
    }
  );
  useAuth.getState().setAuth(token, user);
}
