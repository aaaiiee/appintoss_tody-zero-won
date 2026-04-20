import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * 모든 origin에서의 요청 허용 (토스 WebView origin이 고정적이지 않아서 * 사용).
 * 쿠키/자격증명은 포함하지 않으므로 보안 이슈 없음 (JWT는 body/response로 전달).
 */
export function applyCors(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );
  res.setHeader('Access-Control-Max-Age', '86400');
}

/** OPTIONS 프리플라이트 처리. preflight면 204 응답, 아니면 false 반환. */
export function handlePreflight(req: VercelRequest, res: VercelResponse): boolean {
  applyCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}
