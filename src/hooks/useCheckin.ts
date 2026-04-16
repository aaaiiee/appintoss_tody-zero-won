import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { photoUrl?: string; diary?: string; useExemption?: boolean }) =>
      api('/checkins', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['me'] }),
  });
}
