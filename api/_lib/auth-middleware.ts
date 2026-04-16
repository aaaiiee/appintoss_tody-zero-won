import { verifyJwt } from './jwt';

export async function requireUser(req: Request): Promise<string> {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) throw new Response('Unauthorized', { status: 401 });
  const token = auth.slice(7);
  const { userId } = await verifyJwt(token);
  return userId;
}
