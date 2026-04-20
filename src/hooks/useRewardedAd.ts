import { useCallback, useEffect, useRef, useState } from 'react';

const REWARDED_AD_GROUP_ID =
  import.meta.env.VITE_REWARDED_AD_GROUP_ID ?? 'ait-ad-test-rewarded-id';

type AdStatus = 'idle' | 'loading' | 'ready' | 'showing' | 'unsupported';

type LoadEvent =
  | { type: 'loaded' }
  | { type: 'failedToLoad'; data?: { code?: string; message?: string } };

type ShowEvent =
  | { type: 'show' }
  | { type: 'dismissed' }
  | { type: 'failedToShow'; data?: { code?: string; message?: string } }
  | { type: 'userEarnedReward'; data: { unitType: string; unitAmount: number } };

export function useRewardedAd(options?: {
  onReward?: (unitType: string, unitAmount: number) => void;
  onDismiss?: () => void;
}) {
  const [status, setStatus] = useState<AdStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const unregisterLoadRef = useRef<(() => void) | null>(null);
  const rewardedThisSessionRef = useRef(false);

  const loadAd = useCallback(async () => {
    setError(null);
    try {
      const { loadFullScreenAd } = await import('@apps-in-toss/web-framework');
      if (loadFullScreenAd.isSupported() !== true) {
        setStatus('unsupported');
        return;
      }
      setStatus('loading');
      const unregister = loadFullScreenAd({
        options: { adGroupId: REWARDED_AD_GROUP_ID },
        onEvent: (event: LoadEvent) => {
          if (event.type === 'loaded') {
            setStatus('ready');
          } else if (event.type === 'failedToLoad') {
            setStatus('idle');
            setError(event.data?.message ?? '광고 로드 실패');
          }
        },
        onError: (err: Error) => {
          setStatus('idle');
          setError(err.message);
        },
      });
      unregisterLoadRef.current = typeof unregister === 'function' ? unregister : null;
    } catch {
      setStatus('unsupported');
    }
  }, []);

  const showAd = useCallback(async () => {
    if (status !== 'ready') return;
    try {
      const { showFullScreenAd } = await import('@apps-in-toss/web-framework');
      if (showFullScreenAd.isSupported() !== true) {
        setStatus('unsupported');
        return;
      }
      rewardedThisSessionRef.current = false;
      setStatus('showing');
      const unregister = showFullScreenAd({
        options: { adGroupId: REWARDED_AD_GROUP_ID },
        onEvent: (event: ShowEvent) => {
          if (event.type === 'show') {
            // pause app media if any
          } else if (event.type === 'userEarnedReward') {
            rewardedThisSessionRef.current = true;
            options?.onReward?.(event.data.unitType, event.data.unitAmount);
          } else if (event.type === 'dismissed') {
            setStatus('idle');
            options?.onDismiss?.();
            // preload next
            loadAd();
          } else if (event.type === 'failedToShow') {
            setStatus('idle');
            setError(event.data?.message ?? '광고 표시 실패');
            loadAd();
          }
        },
        onError: (err: Error) => {
          setStatus('idle');
          setError(err.message);
          loadAd();
        },
      });
      if (typeof unregister === 'function') {
        // store nothing — cleanup handled on dismiss
      }
    } catch (e: unknown) {
      setStatus('idle');
      setError(e instanceof Error ? e.message : '광고 표시 오류');
    }
  }, [status, options, loadAd]);

  // Initial preload
  useEffect(() => {
    loadAd();
    return () => {
      unregisterLoadRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    status,
    isReady: status === 'ready',
    isShowing: status === 'showing',
    isLoading: status === 'loading',
    isSupported: status !== 'unsupported',
    error,
    showAd,
    reload: loadAd,
  };
}
