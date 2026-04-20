// src/lib/toss-sdk.ts
export async function loadAppLogin() {
  const m = await import('@apps-in-toss/web-framework');
  return m.appLogin;
}

export async function loadShare() {
  const m = await import('@apps-in-toss/web-framework');
  return { share: m.share, getTossShareLink: m.getTossShareLink };
}

export async function loadTossAds() {
  const m = await import('@apps-in-toss/web-framework');
  if (m.TossAds.initialize.isSupported() !== true) return null;
  return m.TossAds;
}
