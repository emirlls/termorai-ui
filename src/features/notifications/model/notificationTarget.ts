import { paths } from '@/shared/config/paths';
import { LiveEventKind } from '@/shared/domain/enums';

export interface NotificationSubject {
  kind: LiveEventKind;
  subjectId: string;
  tenantId: string | null;
}

/** Where a finished piece of work is shown, and the workspace to select first. */
export const notificationTarget = ({ kind, subjectId, tenantId }: NotificationSubject) => {
  const pathOf: Record<LiveEventKind, string> = {
    [LiveEventKind.DocumentProcessing]: paths.document(subjectId),
    [LiveEventKind.AssistantAnswer]: paths.conversation(subjectId),
    [LiveEventKind.ObligationDue]: paths.document(subjectId, 'obligations'),
    [LiveEventKind.ObligationOverdue]: paths.document(subjectId, 'obligations'),
    [LiveEventKind.ObligationSuggestions]: paths.document(subjectId, 'obligations'),
    [LiveEventKind.ObligationChanges]: paths.document(subjectId, 'obligations'),
  };
  return { path: pathOf[kind], tenantId };
};
