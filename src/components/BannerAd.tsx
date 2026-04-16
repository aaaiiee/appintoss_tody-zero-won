import { useEffect, useRef } from 'react';
import { useTossBanner } from '../hooks/useTossBanner';
import { getBannerAdGroupId } from '../lib/adConstants';

const isTossEnvironment = () =>
  !!(window as unknown as { ReactNativeWebView?: unknown }).ReactNativeWebView;

interface BannerAdProps {
  variant?: 'text' | 'image';
  mode?: 'fixed' | 'inline';
  style?: React.CSSProperties;
}

export function BannerAd({ variant = 'text', mode = 'inline', style }: BannerAdProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isInitialized, attachBanner } = useTossBanner();
  const adGroupId = getBannerAdGroupId(variant);

  useEffect(() => {
    if (!isInitialized || !containerRef.current) return;

    let attached: any;
    (async () => {
      attached = await attachBanner(adGroupId, containerRef.current!, {
        theme: 'auto',
        tone: 'blackAndWhite',
        variant: 'expanded',
        callbacks: {
          onAdRendered: (p: any) => console.log('[BannerAd] Rendered:', p.slotId),
          onAdViewable: (p: any) => console.log('[BannerAd] Viewable:', p.slotId),
          onAdImpression: (p: any) => console.log('[BannerAd] Impression:', p.slotId),
          onAdClicked: (p: any) => console.log('[BannerAd] Clicked:', p.slotId),
          onNoFill: (p: any) => console.warn('[BannerAd] No fill:', p.slotId),
          onAdFailedToRender: (p: any) => console.error('[BannerAd] Failed:', p.error?.message),
        },
      });
    })();

    return () => {
      attached?.destroy();
    };
  }, [isInitialized, adGroupId, attachBanner]);

  if (!isTossEnvironment()) {
    return (
      <div
        style={{
          width: '100%',
          height: mode === 'fixed' ? 96 : 50,
          backgroundColor: '#F3F4F6',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#9CA3AF',
          fontSize: 11,
          gap: 6,
          ...style,
        }}
      >
        <span>📢</span>
        <span>Banner Ad ({mode === 'fixed' ? '96px' : 'inline'})</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: mode === 'fixed' ? 96 : undefined,
        ...style,
      }}
    />
  );
}
