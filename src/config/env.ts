export const env = {
  apiBase: import.meta.env.VITE_API_BASE ?? '/api',
  tossAdsAppId: import.meta.env.VITE_TOSS_ADS_APP_ID ?? '',
} as const;

if (!env.tossAdsAppId && import.meta.env.PROD) {
  console.warn('VITE_TOSS_ADS_APP_ID is not set');
}
