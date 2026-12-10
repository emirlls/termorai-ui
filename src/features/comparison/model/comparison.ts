import { ChangeType } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

/** ReviewConstants.NoteMaxLength. */
export const CHANGE_NOTE_MAX = 1_000;

export const changeTone = (type: ChangeType): BadgeTone => {
  switch (type) {
    case ChangeType.Added:
      return 'success';
    case ChangeType.Removed:
      return 'danger';
    case ChangeType.Modified:
      return 'warning';
    default:
      return 'neutral';
  }
};

/** The default pair: the version before the newest against the newest (versions arrive newest first). */
export const defaultPair = (versionIds: string[]) =>
  versionIds.length >= 2 ? { baseVersionId: versionIds[1]!, targetVersionId: versionIds[0]! } : null;

/** How many changes still wait for a reviewer. */
export const unreviewedCount = (changes: { changeType: ChangeType; isReviewed: boolean }[]) =>
  changes.filter((change) => change.changeType !== ChangeType.Unchanged && !change.isReviewed).length;
