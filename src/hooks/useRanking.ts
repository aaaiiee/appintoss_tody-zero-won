import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export type RankingUser = {
  id: string;
  nickname: string;
  current_streak: number;
  character_name: string;
};

const MOCK_RANKING: RankingUser[] = [
  { id: '1', nickname: '절약왕소희', current_streak: 45, character_name: '황금돼지' },
  { id: '2', nickname: '무지출마스터', current_streak: 38, character_name: '황금돼지' },
  { id: '3', nickname: '지갑수호자', current_streak: 31, character_name: '황금돼지' },
  { id: '4', nickname: '커피참는중', current_streak: 27, character_name: '돼지' },
  { id: '5', nickname: '배달안시킴', current_streak: 22, character_name: '돼지' },
  { id: '6', nickname: '집밥러버', current_streak: 19, character_name: '돼지' },
  { id: '7', nickname: '택시안탐', current_streak: 15, character_name: '돼지' },
  { id: '8', nickname: '도시락파', current_streak: 12, character_name: '돼지' },
  { id: '9', nickname: '편의점금지', current_streak: 9, character_name: '새끼돼지' },
  { id: '10', nickname: '아아한잔도안함', current_streak: 7, character_name: '새끼돼지' },
];

export function useRanking() {
  return useQuery({
    queryKey: ['ranking'],
    queryFn: async () => {
      try {
        return await api<{ top: RankingUser[]; myRank: number }>('/ranking');
      } catch {
        return { top: MOCK_RANKING, myRank: 42 };
      }
    },
  });
}
