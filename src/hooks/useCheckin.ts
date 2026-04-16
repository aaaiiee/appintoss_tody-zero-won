import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { updateMockMe } from './useMe';
import type { Me } from './useMe';
import { addCheckinRecord } from './useCheckinHistory';
import { todayKST, yesterdayKST } from '../lib/date';
import { computeCheckinReward } from '../lib/rewards';

const LEVEL_THRESHOLDS = [0, 3, 10, 30];
const LEVEL_NAMES = ['꼬물이', '새끼돼지', '돼지', '황금돼지'];

function computeLevel(streak: number) {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (streak >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  return { level, name: LEVEL_NAMES[level - 1] };
}

function computeNextStreak(lastDate: string | null, today: string, yesterday: string, current: number) {
  if (lastDate === today) return current;
  if (lastDate === yesterday) return current + 1;
  return 1;
}

export function useCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      photoUrl?: string;
      diary?: string;
      useExemption?: boolean;
    }) => {
      const today = todayKST();
      const me = qc.getQueryData<Me>(['me']);
      const previewStreak = me
        ? computeNextStreak(me.last_checkin_date, today, yesterdayKST(), me.current_streak ?? 0)
        : 1;
      const rewardPreview = computeCheckinReward(previewStreak);
      try {
        const result = await api<{ status: string; streak: number; pointsEarned?: number; bonus?: number }>(
          '/checkins',
          { method: 'POST', body: JSON.stringify(input) },
        );
        addCheckinRecord({
          date: today,
          status: input.useExemption ? 'exemption' : 'success',
          diary: input.diary ?? '',
          pointsEarned: input.useExemption ? 0 : (result.pointsEarned ?? rewardPreview.total),
        });
        return { ...result, bonus: result.bonus ?? (input.useExemption ? 0 : rewardPreview.bonus) };
      } catch {
        if (!me) return { status: 'offline', streak: 0, bonus: 0 };

        if (me.last_checkin_date === today) {
          return { status: 'already', streak: me.current_streak, bonus: 0 };
        }

        if (input.useExemption) {
          if ((me.exemption_tickets ?? 0) <= 0) {
            throw new Error('면제권이 부족합니다');
          }
          updateMockMe({
            exemption_tickets: (me.exemption_tickets ?? 0) - 1,
            last_checkin_date: today,
          });
          addCheckinRecord({
            date: today,
            status: 'exemption',
            diary: input.diary ?? '',
            pointsEarned: 0,
          });
          return { status: 'exemption', streak: me.current_streak, bonus: 0 };
        }

        const nextStreak = previewStreak;
        const reward = rewardPreview;
        const lvl = computeLevel(nextStreak);
        const isDefaultName = LEVEL_NAMES.includes(me.character_name);
        updateMockMe({
          current_streak: nextStreak,
          longest_streak: Math.max(me.longest_streak ?? 0, nextStreak),
          last_checkin_date: today,
          total_points: (me.total_points ?? 0) + reward.total,
          character_level: lvl.level,
          character_name: isDefaultName ? lvl.name : me.character_name,
        });
        addCheckinRecord({
          date: today,
          status: 'success',
          diary: input.diary ?? '',
          pointsEarned: reward.total,
        });
        return { status: 'success', streak: nextStreak, bonus: reward.bonus, pointsEarned: reward.total };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me'] });
      qc.invalidateQueries({ queryKey: ['checkinHistory'] });
    },
  });
}
