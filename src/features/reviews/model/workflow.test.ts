import { describe, expect, it } from 'vitest';
import { ReviewTaskStatus } from '@/shared/domain/enums';
import { availableTransitions, isDecision } from './workflow';

const all = { canManage: true, canDecide: true, isAssignee: true };

describe('availableTransitions', () => {
  it('follows the workflow', () => {
    expect(availableTransitions(ReviewTaskStatus.Draft, all)).toEqual([
      ReviewTaskStatus.InReview,
      ReviewTaskStatus.Archived,
    ]);
    expect(availableTransitions(ReviewTaskStatus.Archived, all)).toEqual([]);
  });

  it('leaves decisions to the assignee with the decide permission', () => {
    expect(availableTransitions(ReviewTaskStatus.InReview, { ...all, isAssignee: false })).toEqual([]);
    expect(availableTransitions(ReviewTaskStatus.InReview, { ...all, canDecide: false })).toEqual([]);
    expect(
      availableTransitions(ReviewTaskStatus.InReview, {
        canManage: false,
        canDecide: true,
        isAssignee: true,
      }),
    ).toEqual([ReviewTaskStatus.ChangesRequested, ReviewTaskStatus.Approved, ReviewTaskStatus.Rejected]);
  });

  it('needs the manage permission for the other moves', () => {
    expect(availableTransitions(ReviewTaskStatus.ChangesRequested, { ...all, canManage: false })).toEqual([]);
  });

  it('knows the decisions', () => {
    expect(isDecision(ReviewTaskStatus.Approved)).toBe(true);
    expect(isDecision(ReviewTaskStatus.InReview)).toBe(false);
  });
});
