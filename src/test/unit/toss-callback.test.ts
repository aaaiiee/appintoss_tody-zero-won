import { describe, it, expect } from 'vitest';
import {
  parseReferrer,
  parseUserKey,
  verifyBasicAuth,
  CALLBACK_REFERRERS,
} from '../../../api/_lib/toss-callback';

describe('parseReferrer', () => {
  it('accepts the 3 valid referrers', () => {
    for (const r of CALLBACK_REFERRERS) {
      expect(parseReferrer(r)).toBe(r);
    }
  });
  it('rejects unknown values', () => {
    expect(parseReferrer('unknown')).toBeNull();
    expect(parseReferrer('')).toBeNull();
    expect(parseReferrer(null)).toBeNull();
    expect(parseReferrer(123)).toBeNull();
  });
});

describe('parseUserKey', () => {
  it('accepts positive integers (number or string)', () => {
    expect(parseUserKey(443731103)).toBe(443731103);
    expect(parseUserKey('443731103')).toBe(443731103);
  });
  it('rejects invalid values', () => {
    expect(parseUserKey(0)).toBeNull();
    expect(parseUserKey(-1)).toBeNull();
    expect(parseUserKey('abc')).toBeNull();
    expect(parseUserKey(1.5)).toBeNull();
    expect(parseUserKey(null)).toBeNull();
    expect(parseUserKey(undefined)).toBeNull();
  });
});

describe('verifyBasicAuth', () => {
  it('accepts matching Basic header', () => {
    expect(verifyBasicAuth('Basic abc123', 'abc123')).toBe(true);
  });
  it('rejects when expected is missing', () => {
    expect(verifyBasicAuth('Basic abc123', undefined)).toBe(false);
    expect(verifyBasicAuth('Basic abc123', '')).toBe(false);
  });
  it('rejects mismatched values', () => {
    expect(verifyBasicAuth('Basic wrong', 'abc123')).toBe(false);
    expect(verifyBasicAuth('Bearer abc123', 'abc123')).toBe(false);
    expect(verifyBasicAuth(null, 'abc123')).toBe(false);
    expect(verifyBasicAuth('', 'abc123')).toBe(false);
  });
});
