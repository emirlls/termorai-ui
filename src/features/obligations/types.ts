import type {
  ObligationKind,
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
  /** Calendar date (DateOnly). */
  dueDate: string;
  /** Negative once the due date has passed. */
  daysLeft: number;
  isOverdue: boolean;
  recurrence: ObligationRecurrence;
  reminderDaysBefore: number;
  status: ObligationStatus;
  assigneeUserId: string | null;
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

export interface ObligationCreateInput {
  documentId: string;
  title: string;
  description: string | null;
  dueDate: string;
  recurrence: ObligationRecurrence;
  reminderDaysBefore: number;
  assigneeUserId: string | null;
}

/** Title, due date and recurrence are only sent for manual obligations. */
export interface ObligationUpdateInput {
  title: string | null;
  description: string | null;
  dueDate: string | null;
  recurrence: ObligationRecurrence | null;
  reminderDaysBefore: number;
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
