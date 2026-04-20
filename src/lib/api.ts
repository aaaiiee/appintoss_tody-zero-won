import { useAuth } from '../stores/auth-store';
import { env } from '../config/env';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = useAuth.getState().token;
  const res = await fetch(`${env.apiBase}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    useAuth.getState().clear();
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`API ${path} ${res.status}: ${errText.slice(0, 200)}`);
  }
  return res.json();
}
