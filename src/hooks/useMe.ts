import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../stores/auth-store';

export type Me = {
  id: string;
  nickname: string;
  character_level: number;
  character_name: string;
  total_points: number;
  exemption_tickets: number;
  current_streak: number;
  longest_streak: number;
  last_checkin_date: string | null;
};

let mockMe: Me = {
  id: 'mock',
  nickname: '테스터',
  character_level: 1,
  character_name: '꼬물이',
  total_points: 0,
  exemption_tickets: 1,
  current_streak: 0,
  longest_streak: 0,
  last_checkin_date: null,
};

export function updateMockMe(patch: Partial<Me>) {
  mockMe = { ...mockMe, ...patch };
}

export function useMe() {
  const user = useAuth((s) => s.user);
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return await api<Me>('/me');
      } catch {
        return { ...mockMe, id: user?.id ?? 'mock', nickname: user?.nickname ?? '테스터' };
      }
    },
  });
}
