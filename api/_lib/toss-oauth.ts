import https from 'node:https';

export type TossTokens = {
  accessToken: string;
  refreshToken: string;
  tossCi: string;
  nickname: string;
  userKey: number;
};

export async function exchangeCode(code: string): Promise<TossTokens> {
  const agent = new https.Agent({
    cert: process.env.TOSS_MTLS_CERT_PEM!,
    key: process.env.TOSS_MTLS_KEY_PEM!,
  });

  const tokenRes = await fetch('https://oauth2.cert.toss.im/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    // @ts-expect-error node fetch agent
    agent,
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: process.env.TOSS_OAUTH_CLIENT_ID!,
      client_secret: process.env.TOSS_OAUTH_CLIENT_SECRET!,
    }),
  });
  if (!tokenRes.ok) throw new Error(`Toss token exchange failed: ${tokenRes.status}`);
  const tokens = await tokenRes.json();

  const userRes = await fetch('https://oauth2.cert.toss.im/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
    // @ts-expect-error node fetch agent
    agent,
  });
  const user = await userRes.json();

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    tossCi: user.ci,
    nickname: user.nickname,
    userKey: Number(user.userKey ?? user.user_key),
  };
}
