export type ExemptionResult = {
  tickets: number;
  streak: number;
  status: 'exemption' | 'failed';
};

export function applyExemption(args: { tickets: number; currentStreak: number }): ExemptionResult {
  if (args.tickets > 0) {
    return { tickets: args.tickets - 1, streak: args.currentStreak, status: 'exemption' };
  }
  return { tickets: 0, streak: 0, status: 'failed' };
}
