import type { AuditAction } from '@/shared/domain/enums';

/** Who did what and when; it names records but never holds contract text. */
export interface AuditEntry {
  id: string;
  actorUserId: string;
  actorUserName: string | null;
  action: AuditAction;
  collectionId: string | null;
  documentId: string | null;
  targetId: string | null;
  details: string | null;
  occurredAt: string;
}

export interface AuditEntryListInput {
  action?: AuditAction;
  actorUserId?: string;
  documentId?: string;
  from?: string | null;
  to?: string | null;
  skipCount?: number;
  maxResultCount?: number;
}
