import type {
  BusinessDayRule,
  ExtractionQuality,
  ObligationAnchor,
  ObligationCategory,
  ObligationChangeKind,
  ObligationKind,
  ObligationOffsetUnit,
  ObligationPriority,
  ObligationProposalStatus,
  ProposalAmbiguity,
  ResponsibleParty,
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
  category: ObligationCategory;
  priority: ObligationPriority;
  responsibleParty: ResponsibleParty;
  /** The AI suggestion it was approved from, with the contract's sentence and where it is. */
  proposalId: string | null;
  sourceExcerpt: string | null;
  sourceClauseNumber: string | null;
  sourcePageNumber: number | null;
  /** What the contract fields call for; the dates stay as they are until a person accepts it. */
  pendingChange: ObligationPendingChange | null;
}

/** `scheduledDate` is the new date of a reschedule, before the business-day rule moves it. */
export interface ObligationPendingChange {
  kind: ObligationChangeKind;
  scheduledDate: string | null;
  detectedAt: string;
}

/** The obligation after an accepted change; none when the change removed it. */
export interface ObligationChangeResult {
  removed: boolean;
  obligation: Obligation | null;
}

/** What it is about, how much it matters and which side must act. */
export interface ObligationClassification {
  category: ObligationCategory;
  priority: ObligationPriority;
  responsibleParty: ResponsibleParty;
}

/**
 * An obligation the AI read from a clause; only a person's approval tracks it. The date rule is `fixedDate`, or the
 * signed `offsetValue` from the contract date `anchor` or from `referenceEvent`, whose date is unknown until it
 * happens.
 */
export interface ObligationProposal extends ObligationClassification {
  id: string;
  documentId: string;
  documentTitle: string | null;
  documentVersionId: string;
  isCurrentVersion: boolean;
  title: string;
  description: string | null;
  obligatedParty: string | null;
  evidence: string;
  heading: string | null;
  clauseNumber: string | null;
  pageNumber: number | null;
  chunkId: string | null;
  quality: ExtractionQuality;
  recurrence: ObligationRecurrence;
  anchor: ObligationAnchor | null;
  offsetValue: number | null;
  offsetUnit: ObligationOffsetUnit | null;
  fixedDate: string | null;
  referenceEvent: string | null;
  ruleText: string | null;
  ambiguities: ProposalAmbiguity[];
  status: ObligationProposalStatus;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  isCarriedOver: boolean;
  obligationId: string | null;
  model: string;
  creationTime: string;
}

export interface ObligationProposalListInput {
  /** Without a status: the suggestions that wait for a decision. */
  status?: ObligationProposalStatus;
  documentId?: string;
  skipCount: number;
  maxResultCount: number;
}

export interface ObligationProposalUpdateInput extends ObligationClassification {
  title: string;
  description: string | null;
  recurrence: ObligationRecurrence;
}

/** `eventDate` is the date of the event a deadline is counted from (then `anchor` is a fixed date). */
export interface ObligationProposalApproveInput extends ObligationClassification {
  title: string;
  description: string | null;
  anchor: ObligationAnchor;
  dueDate: string | null;
  eventDate: string | null;
  offsetValue: number;
  offsetUnit: ObligationOffsetUnit;
  businessDayRule: BusinessDayRule;
  recurrence: ObligationRecurrence;
  reminderDaysBefore: number;
  assigneeUserIds: string[];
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
  pendingChangeOnly?: boolean;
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

export interface ObligationCreateInput extends ObligationScheduleInput, ObligationClassification {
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
  category: ObligationCategory;
  priority: ObligationPriority;
  responsibleParty: ResponsibleParty;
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
