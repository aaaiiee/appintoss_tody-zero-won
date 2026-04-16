import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { updateMockMe } from './useMe';

export function useAdReward() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { unitAmount: number }) => {
      try {
        return await api<{ pointsEarned: number }>('/ads/reward', { method: 'POST' });
      } catch {
        // Dev/offline fallback: update mock state
        const currentMe = qc.getQueryData<any>(['me']);
        if (currentMe) {
          updateMockMe({ total_points: (currentMe.total_points ?? 0) + payload.unitAmount });
        }
        return { pointsEarned: payload.unitAmount };
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}
