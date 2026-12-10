import { ReviewTaskStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

/** ReviewConstants in Domain.Shared. */
export const REVIEW_TITLE_MAX = 200;
export const REVIEW_COMMENT_MAX = 4_000;
export const REVIEW_NOTE_MAX = 1_000;

/** ReviewTask.AllowedTransitions in the domain; the API refuses anything else with 409. */
const allowed: Record<ReviewTaskStatus, ReviewTaskStatus[]> = {
  [ReviewTaskStatus.Draft]: [ReviewTaskStatus.InReview, ReviewTaskStatus.Archived],
  [ReviewTaskStatus.InReview]: [
    ReviewTaskStatus.ChangesRequested,
    ReviewTaskStatus.Approved,
    ReviewTaskStatus.Rejected,
  ],
  [ReviewTaskStatus.ChangesRequested]: [ReviewTaskStatus.InReview],
  [ReviewTaskStatus.Approved]: [ReviewTaskStatus.Archived],
  [ReviewTaskStatus.Rejected]: [ReviewTaskStatus.Archived],
  [ReviewTaskStatus.Archived]: [],
};

/** Decisions need Reviews.Decide and may only be taken by the assignee. */
export const isDecision = (status: ReviewTaskStatus) =>
  status === ReviewTaskStatus.ChangesRequested ||
  status === ReviewTaskStatus.Approved ||
  status === ReviewTaskStatus.Rejected;

/**
 * The moves the current user can make from a status: the workflow's next states, minus decisions when the user
 * may not decide or is not the assignee, and minus the other moves without Reviews.Manage. The API checks again.
 */
export const availableTransitions = (
  status: ReviewTaskStatus,
  { canManage, canDecide, isAssignee }: { canManage: boolean; canDecide: boolean; isAssignee: boolean },
) => allowed[status].filter((target) => (isDecision(target) ? canDecide && isAssignee : canManage));

export const reviewStatusTone = (status: ReviewTaskStatus): BadgeTone => {
  switch (status) {
    case ReviewTaskStatus.InReview:
      return 'info';
    case ReviewTaskStatus.ChangesRequested:
      return 'warning';
    case ReviewTaskStatus.Approved:
      return 'success';
    case ReviewTaskStatus.Rejected:
      return 'danger';
    case ReviewTaskStatus.Archived:
      return 'outline';
    default:
      return 'neutral';
  }
};
