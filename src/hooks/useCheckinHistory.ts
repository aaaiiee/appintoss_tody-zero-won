import { useQuery, useQueryClient } from '@tanstack/react-query';

export type CheckinRecord = {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number; // ms since epoch
  status: 'success' | 'exemption';
  diary: string;
  pointsEarned: number;
};

const STORAGE_KEY = 'checkin_history';

function loadHistory(): CheckinRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CheckinRecord[];
  } catch {
    return [];
  }
}

function saveHistory(history: CheckinRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function addCheckinRecord(record: Omit<CheckinRecord, 'id' | 'timestamp'>) {
  const list = loadHistory();
  const next: CheckinRecord = {
    ...record,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  const updated = [next, ...list].slice(0, 100);
  saveHistory(updated);
  return next;
}

export function useCheckinHistory() {
  return useQuery({
    queryKey: ['checkinHistory'],
    queryFn: async () => loadHistory(),
  });
}

export function useInvalidateCheckinHistory() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['checkinHistory'] });
}

export function formatCheckinTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - ts;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHr < 24) return `${diffHr}시간 전`;
  if (diffDay < 7) return `${diffDay}일 전`;

  const m = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${m}.${day} ${hh}:${mm}`;
}

export function formatCheckinDate(date: string): string {
  const [, m, d] = date.split('-');
  return `${parseInt(m, 10)}월 ${parseInt(d, 10)}일`;
}
