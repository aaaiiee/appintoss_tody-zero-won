import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export type Room = {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  max_members: number;
};

function genMockCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

let mockRooms: Room[] = [];

export function useMyRooms() {
  return useQuery({
    queryKey: ['rooms'],
    queryFn: async () => {
      try {
        return await api<Room[]>('/rooms');
      } catch {
        return mockRooms;
      }
    },
  });
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: ['rooms', id],
    queryFn: async () => {
      try {
        return await api<{ room: Room; members: any[]; todays: any[] }>(`/rooms/${id}`);
      } catch {
        const room = mockRooms.find((r) => r.id === id);
        return {
          room: room ?? { id, name: '방', invite_code: '', owner_id: 'mock', max_members: 8 },
          members: [
            {
              user_id: 'mock',
              users: { id: 'mock', nickname: '나', current_streak: 0, character_name: '꼬물이' },
            },
          ],
          todays: [],
        };
      }
    },
    enabled: !!id,
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      try {
        return await api<Room>('/rooms', { method: 'POST', body: JSON.stringify({ name }) });
      } catch {
        const room: Room = {
          id: crypto.randomUUID(),
          name,
          invite_code: genMockCode(),
          owner_id: 'mock',
          max_members: 8,
        };
        mockRooms = [...mockRooms, room];
        return room;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useJoinRoom() {
  return useMutation({
    mutationFn: async (invite_code: string) => {
      try {
        return await api<{ roomId: string }>('/rooms/0/join', {
          method: 'POST',
          body: JSON.stringify({ invite_code }),
        });
      } catch {
        return { roomId: 'mock' };
      }
    },
  });
}

export function useLeaveRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      try {
        return await api(`/rooms/${id}/leave`, { method: 'DELETE' });
      } catch {
        mockRooms = mockRooms.filter((r) => r.id !== id);
        return { ok: true };
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}
