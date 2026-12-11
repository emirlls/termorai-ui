import type {
  BusinessDayRule,
  ObligationAnchor,
  ObligationKind,
  ObligationOffsetUnit,
  ObligationRecurrence,
  ObligationSource,
  ObligationStatus,
} from '@/shared/domain/enums';

export interface Obligation {
  id: string;
  documentId: string;
  documentTitle: string | null;
  documentVersionId: string | null;
  kind: ObligationKind;
  source: ObligationSource;
  /** Set for manual obligations; derived ones are named by their kind. */
  title: string | null;
  description: string | null;
  /** The date the rules or a person gave (DateOnly), before the business-day rule moves it. */
  scheduledDate: string;
  /** The date to meet (DateOnly): the scheduled date moved off weekends and holidays when the rule says so. */
  dueDate: string;
  /** Negative once the due date has passed. */
  daysLeft: number;
  isOverdue: boolean;
  businessDayRule: BusinessDayRule;
  anchor: ObligationAnchor;
  /** Signed: negative counts back from the anchor. */
  offsetValue: number;
  offsetUnit: ObligationOffsetUnit;
  recurrence: ObligationRecurrence;
  reminderDaysBefore: number;
  status: ObligationStatus;
  /** Nobody means the contract owner is responsible. */
  assigneeUserIds: string[];
  /** Fields a derived obligation was computed from. */
  sourceFieldKeys: string[];
  /** Every source field was confirmed or corrected by a person. */
  isHumanVerified: boolean;
  completedByUserId: string | null;
  completedAt: string | null;
  completionNote: string | null;
  creationTime: string;
  /** The department of the contract. */
  departmentId: string | null;
  evidence: ObligationEvidence[];
}

export interface ObligationEvidence {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  uploadedByUserId: string;
  creationTime: string;
}

export interface ObligationListInput {
  status?: ObligationStatus;
  assignedToMe?: boolean;
  overdueOnly?: boolean;
  /** yyyy-MM-dd */
  dueFrom?: string;
  dueTo?: string;
  departmentId?: string;
  skipCount?: number;
  maxResultCount?: number;
}

/** A fixed date, or a contract date moved by a signed offset; a relative obligation does not recur. */
export interface ObligationScheduleInput {
  anchor: ObligationAnchor;
  /** Only for a fixed date. */
  dueDate: string | null;
  offsetValue: number;
  offsetUnit: ObligationOffsetUnit;
  businessDayRule: BusinessDayRule;
}

export interface ObligationCreateInput extends ObligationScheduleInput {
  documentId: string;
  title: string;
  description: string | null;
  recurrence: ObligationRecurrence;
  reminderDaysBefore: number;
  assigneeUserIds: string[];
}

/** Title, recurrence and schedule are only sent for manual obligations; the business-day rule for both. */
export interface ObligationUpdateInput {
  title: string | null;
  description: string | null;
  recurrence: ObligationRecurrence | null;
  reminderDaysBefore: number;
  businessDayRule: BusinessDayRule;
  anchor: ObligationAnchor | null;
  dueDate: string | null;
  offsetValue: number | null;
  offsetUnit: ObligationOffsetUnit | null;
}

export interface ObligationReportRow {
  /** Null for contracts without a department. */
  departmentId: string | null;
  departmentName: string | null;
  open: number;
  overdue: number;
  dueSoon: number;
  completed: number;
}

export interface ObligationReport {
  dueSoonDays: number;
  rows: ObligationReportRow[];
}
