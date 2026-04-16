import { useCallback, useEffect, useState } from 'react';

export function useTossBanner() {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isInitialized) return;

    async function init() {
      try {
        const { TossAds } = await import('@apps-in-toss/web-framework');
        if (!TossAds.initialize.isSupported()) {
          console.warn('[TossAds] Banner ad SDK not supported in this environment.');
          return;
        }
        TossAds.initialize({
          callbacks: {
            onInitialized: () => {
              console.log('[TossAds] SDK initialized');
              setIsInitialized(true);
            },
            onInitializationFailed: (error: unknown) => {
              console.error('[TossAds] SDK init failed:', error);
            },
          },
        });
      } catch {
        // SDK not available in browser dev
      }
    }
    init();
  }, [isInitialized]);

  const attachBanner = useCallback(
    async (adGroupId: string, element: HTMLElement, options?: any) => {
      if (!isInitialized) return;
      try {
        const { TossAds } = await import('@apps-in-toss/web-framework');
        return TossAds.attachBanner(adGroupId, element, options);
      } catch {
        return undefined;
      }
    },
    [isInitialized],
  );

  return { isInitialized, attachBanner };
}
