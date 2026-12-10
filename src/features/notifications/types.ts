import type { LiveEventKind } from '@/shared/domain/enums';

/** Finished background AI work of the user: a processed document or an answer (NotificationDto). */
export interface AppNotification {
  id: string;
  tenantId: string | null;
  kind: LiveEventKind;
  subjectId: string;
  subject: string | null;
  succeeded: boolean;
  failureCode: string | null;
  isRead: boolean;
  creationTime: string;
}

/** What a message about finished work needs; both a notification and a live event have it. */
export type FinishedWork = Pick<
  AppNotification,
  'kind' | 'subjectId' | 'subject' | 'succeeded' | 'failureCode' | 'tenantId'
>;
