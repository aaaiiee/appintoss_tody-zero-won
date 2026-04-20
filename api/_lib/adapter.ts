import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applyCors } from './cors';

/**
 * Web API Request/Response 핸들러를 Vercel Node 런타임용으로 어댑트.
 * CORS + OPTIONS preflight를 자동 처리.
 */
export function webAdapter(
  handler: (req: Request) => Promise<Response>
): (req: VercelRequest, res: VercelResponse) => Promise<void> {
  return async (req, res) => {
    applyCors(res);
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    const host = req.headers.host ?? 'localhost';
    const proto = (req.headers['x-forwarded-proto'] as string) ?? 'https';
    const url = `${proto}://${host}${req.url ?? '/'}`;

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else if (typeof value === 'string') {
        headers.set(key, value);
      }
    }

    const body =
      req.method === 'GET' || req.method === 'HEAD'
        ? undefined
        : typeof req.body === 'string'
          ? req.body
          : JSON.stringify(req.body ?? {});

    const webReq = new Request(url, {
      method: req.method,
      headers,
      body,
    });

    try {
      const webRes = await handler(webReq);
      res.status(webRes.status);
      webRes.headers.forEach((value, key) => {
        // CORS 헤더는 이미 설정됨, 중복 방지
        if (!key.toLowerCase().startsWith('access-control-')) {
          res.setHeader(key, value);
        }
      });
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.send(buf);
    } catch (e) {
      console.error('webAdapter error:', e);
      const message = e instanceof Error ? e.message : 'internal';
      res.status(500).json({ error: message });
    }
  };
}
