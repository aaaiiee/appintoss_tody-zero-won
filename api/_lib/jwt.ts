import { SignJWT, jwtVerify } from 'jose';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

export async function signJwt(payload: { userId: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(secret());
}

export async function verifyJwt(token: string): Promise<{ userId: string }> {
  const { payload } = await jwtVerify(token, secret());
  return { userId: payload.userId as string };
}
