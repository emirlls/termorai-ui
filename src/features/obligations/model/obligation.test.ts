import { describe, expect, it } from 'vitest';
import { ObligationStatus } from '@/shared/domain/enums';
import { joinOffset, monthGrid, splitOffset, urgencyOf } from './obligation';

describe('obligation urgency', () => {
  it('marks open obligations by how close the due date is', () => {
    expect(urgencyOf({ status: ObligationStatus.Open, isOverdue: true, daysLeft: -2 })).toBe('overdue');
    expect(urgencyOf({ status: ObligationStatus.Open, isOverdue: false, daysLeft: 7 })).toBe('soon');
    expect(urgencyOf({ status: ObligationStatus.Open, isOverdue: false, daysLeft: 8 })).toBe('later');
  });

  it('does not alarm about completed or dismissed obligations', () => {
    expect(urgencyOf({ status: ObligationStatus.Completed, isOverdue: false, daysLeft: -30 })).toBe('closed');
    expect(urgencyOf({ status: ObligationStatus.Dismissed, isOverdue: false, daysLeft: 1 })).toBe('closed');
  });
});

describe('month grid', () => {
  it('covers whole weeks from Monday to Sunday', () => {
    const grid = monthGrid(new Date(2027, 1, 10));
    expect(grid.from).toBe('2027-02-01');
    expect(grid.to).toBe('2027-02-28');
    expect(grid.days).toHaveLength(28);

    const march = monthGrid(new Date(2027, 2, 1));
    expect(march.from).toBe('2027-03-01');
    expect(march.to).toBe('2027-04-04');
    expect(march.days.length % 7).toBe(0);
  });
});

describe('offsets', () => {
  it('splits a signed offset into an amount and a direction and joins it back', () => {
    expect(splitOffset(-10)).toEqual({ amount: 10, direction: 'before' });
    expect(splitOffset(0)).toEqual({ amount: 0, direction: 'after' });
    expect(joinOffset(10, 'before')).toBe(-10);
    expect(joinOffset(3, 'after')).toBe(3);
  });
});
