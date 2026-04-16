import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export type RankingUser = {
  id: string;
  nickname: string;
  current_streak: number;
  character_name: string;
};

export function useRanking() {
  return useQuery({
    queryKey: ['ranking'],
    queryFn: () => api<{ top: RankingUser[]; myRank: number }>('/ranking'),
  });
}
