import { describe, it, expect } from 'vitest';
import { computeLevel } from '../../../api/_lib/character';

describe('computeLevel', () => {
  it('Lv1 꼬물이 at streak 0-2', () => {
    expect(computeLevel(0)).toEqual({ level: 1, name: '꼬물이' });
    expect(computeLevel(2)).toEqual({ level: 1, name: '꼬물이' });
  });
  it('Lv2 새끼돼지 at streak 3-9', () => {
    expect(computeLevel(3)).toEqual({ level: 2, name: '새끼돼지' });
  });
  it('Lv3 돼지 at streak 10-29', () => {
    expect(computeLevel(10)).toEqual({ level: 3, name: '돼지' });
  });
  it('Lv4 황금돼지 at streak >= 30', () => {
    expect(computeLevel(30)).toEqual({ level: 4, name: '황금돼지' });
  });
});
