import { describe, it, expect } from 'vitest';
import { applyExemption } from '../../../api/_lib/exemption';

describe('applyExemption', () => {
  it('keeps streak when ticket available', () => {
    const r = applyExemption({ tickets: 1, currentStreak: 7 });
    expect(r.tickets).toBe(0);
    expect(r.streak).toBe(7);
    expect(r.status).toBe('exemption');
  });

  it('resets streak when no ticket', () => {
    const r = applyExemption({ tickets: 0, currentStreak: 7 });
    expect(r.tickets).toBe(0);
    expect(r.streak).toBe(0);
    expect(r.status).toBe('failed');
  });
});
