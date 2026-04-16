// src/lib/toss-sdk.ts
export async function loadAppLogin() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.appLogin.isSupported() !== true) return null;
  return m.appLogin;
}

export async function loadShare() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.share.isSupported() !== true) return null;
  return { share: m.share, getTossShareLink: m.getTossShareLink };
}

export async function loadTossAds() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.TossAds.isSupported() !== true) return null;
  return m.TossAds;
}
