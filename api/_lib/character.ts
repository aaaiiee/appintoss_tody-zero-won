const TIERS: Array<{ min: number; level: number; name: string }> = [
  { min: 30, level: 4, name: '황금돼지' },
  { min: 10, level: 3, name: '돼지' },
  { min: 3, level: 2, name: '새끼돼지' },
  { min: 0, level: 1, name: '꼬물이' },
];

export function computeLevel(streak: number) {
  const tier = TIERS.find((t) => streak >= t.min)!;
  return { level: tier.level, name: tier.name };
}
