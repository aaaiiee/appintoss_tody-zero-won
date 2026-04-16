import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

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

export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: () => api<Me>('/me') });
}
