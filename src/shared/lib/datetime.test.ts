import { describe, expect, it } from 'vitest';
import { parseApiDate, parseCalendarDate } from './datetime';

describe('parseApiDate', () => {
  it('treats values without an offset as UTC', () => {
    expect(parseApiDate('2026-03-01T10:00:00')?.toISOString()).toBe('2026-03-01T10:00:00.000Z');
  });
});

describe('parseCalendarDate', () => {
  it('reads a date-only value as that local day', () => {
    const date = parseCalendarDate('2027-01-31')!;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2027, 0, 31]);
  });

  it('returns null for empty or invalid values', () => {
    expect(parseCalendarDate(null)).toBeNull();
    expect(parseCalendarDate('not a date')).toBeNull();
  });
});
