import jwt from 'jsonwebtoken';

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  return secret;
}

export async function signJwt(payload: { userId: string }): Promise<string> {
  return jwt.sign(payload, getSecret(), {
    algorithm: 'HS256',
    expiresIn: '14d',
  });
}

export async function verifyJwt(token: string): Promise<{ userId: string }> {
  const decoded = jwt.verify(token, getSecret()) as { userId: string };
  return { userId: decoded.userId };
}
