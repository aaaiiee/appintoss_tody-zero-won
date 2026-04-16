import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type Room = {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  max_members: number;
};

export function useMyRooms() {
  return useQuery({ queryKey: ['rooms'], queryFn: () => api<Room[]>('/rooms') });
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: ['rooms', id],
    queryFn: () => api<{ room: Room; members: any[]; todays: any[] }>(`/rooms/${id}`),
    enabled: !!id,
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      api<Room>('/rooms', { method: 'POST', body: JSON.stringify({ name }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useJoinRoom() {
  return useMutation({
    mutationFn: (invite_code: string) =>
      api<{ roomId: string }>('/rooms/0/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code }),
      }),
  });
}

export function useLeaveRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/rooms/${id}/leave`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}
