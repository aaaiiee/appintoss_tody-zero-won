import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { loadTossAds } from '../lib/toss-sdk';

export function useAdReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const ads = await loadTossAds();
      if (!ads) throw new Error('Ads not supported');
      await ads.loadFullScreenAd();
      const result = await ads.showFullScreenAd();
      if (!result.userEarnedReward) throw new Error('No reward');
      return api<{ pointsEarned: number }>('/ads/reward', { method: 'POST' });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}
