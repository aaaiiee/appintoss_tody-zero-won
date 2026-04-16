import { loadAppLogin } from './toss-sdk';
import { api } from './api';
import { useAuth } from '../stores/auth-store';

export async function login() {
  const appLogin = await loadAppLogin();
  if (!appLogin) {
    console.warn('appLogin not supported (browser)');
    useAuth.getState().setAuth('mock-token', { id: 'mock', nickname: '테스터' });
    return;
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
