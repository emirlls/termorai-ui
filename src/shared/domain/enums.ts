/**
 * Mirrors of the API enums (Termorai.Domain.Shared/Enums). The API serializes enums as numbers and accepts numbers
 * or names; dictionary keys that are enums arrive as names (see `countsByName`).
 */
type ValueOf<T> = T[keyof T];

export const AiOperation = {
  TextExtraction: 1,
  Embedding: 2,
  FieldExtraction: 3,
  AssistantAnswer: 4,
} as const;
export type AiOperation = ValueOf<typeof AiOperation>;

export const AnswerStatus = { Pending: 1, Processing: 2, Completed: 3, Failed: 4 } as const;
export type AnswerStatus = ValueOf<typeof AnswerStatus>;

export const AuditAction = {
  CollectionCreated: 1,
  CollectionUpdated: 2,
  CollectionArchived: 3,
  CollectionAccessChanged: 4,
  DocumentUploaded: 10,
  DocumentVersionUploaded: 11,
  DocumentDownloaded: 12,
  DocumentArchived: 13,
  DocumentDeleted: 14,
  DocumentDepartmentChanged: 15,
  ProcessingRetried: 20,
  FieldConfirmed: 30,
  FieldCorrected: 31,
  FieldRejected: 32,
  FindingStatusChanged: 40,
  FindingAssigned: 41,
  RiskRuleChanged: 42,
  ReviewCreated: 50,
  ReviewStatusChanged: 51,
  ReviewAssigned: 52,
  VersionChangeReviewed: 53,
  MemberInvited: 60,
  MemberRoleChanged: 61,
  MemberDeactivated: 62,
  SettingsChanged: 63,
  DepartmentChanged: 64,
  MemberDepartmentChanged: 65,
  HolidaysChanged: 66,
  ObligationCreated: 70,
  ObligationUpdated: 71,
  ObligationStatusChanged: 72,
  ObligationAssigned: 73,
  ObligationDeleted: 74,
  ObligationEvidenceAdded: 75,
  ObligationEvidenceRemoved: 76,
  ObligationProposalApproved: 77,
  ObligationProposalRejected: 78,
  ObligationProposalFlagged: 79,
  ObligationProposalEdited: 80,
  ObligationChangeAccepted: 81,
  ObligationChangeDeclined: 82,
} as const;
export type AuditAction = ValueOf<typeof AuditAction>;

export const ChangeType = { Unchanged: 0, Added: 1, Removed: 2, Modified: 3 } as const;
export type ChangeType = ValueOf<typeof ChangeType>;

export const ClauseType = {
  Term: 1,
  Renewal: 2,
  Termination: 3,
  Payment: 4,
  PriceAdjustment: 5,
  Penalty: 6,
  Liability: 7,
  Indemnity: 8,
  Confidentiality: 9,
  DataProtection: 10,
  IntellectualProperty: 11,
  GoverningLaw: 12,
  Assignment: 13,
  ForceMajeure: 14,
  DisputeResolution: 15,
  Other: 99,
} as const;
export type ClauseType = ValueOf<typeof ClauseType>;

export const ContractCategory = {
  Supplier: 1,
  Employment: 2,
  Sales: 3,
  NonDisclosure: 4,
  Service: 5,
  Lease: 6,
  Other: 99,
} as const;
export type ContractCategory = ValueOf<typeof ContractCategory>;

/** Contracts get field extraction and risk rules; general documents (policies, procedures) are only indexed. Fixed at creation. */
export const CollectionKind = { Contracts: 1, General: 2 } as const;
export type CollectionKind = ValueOf<typeof CollectionKind>;

/** Restricted: added members only. AllMembers: every member of the workspace, also those who join later. */
export const CollectionVisibility = { Restricted: 1, AllMembers: 2 } as const;
export type CollectionVisibility = ValueOf<typeof CollectionVisibility>;

/** Workspace: every document the asking user may read, resolved again for each question. */
export const ConversationScope = { Document: 1, Collection: 2, Workspace: 3 } as const;
export type ConversationScope = ValueOf<typeof ConversationScope>;

export const DocumentStatus = {
  Uploaded: 1,
  Queued: 2,
  Extracting: 3,
  Indexing: 4,
  Analyzing: 5,
  Ready: 6,
  PartiallyReady: 7,
  Failed: 8,
  Archived: 9,
} as const;
export type DocumentStatus = ValueOf<typeof DocumentStatus>;

export const ExtractionQuality = { Low: 1, Medium: 2, High: 3 } as const;
export type ExtractionQuality = ValueOf<typeof ExtractionQuality>;

export const FieldReviewAction = { Confirm: 1, Correct: 2, Reject: 3 } as const;
export type FieldReviewAction = ValueOf<typeof FieldReviewAction>;

export const FieldReviewStatus = {
  Unreviewed: 1,
  Confirmed: 2,
  Corrected: 3,
  Rejected: 4,
  NotFound: 5,
} as const;
export type FieldReviewStatus = ValueOf<typeof FieldReviewStatus>;

export const FieldValueType = {
  Text: 1,
  Date: 2,
  Number: 3,
  Money: 4,
  Duration: 5,
  Boolean: 6,
  Currency: 7,
  PartyList: 8,
} as const;
export type FieldValueType = ValueOf<typeof FieldValueType>;

export const FindingSource = { Rule: 1, Ai: 2 } as const;
export type FindingSource = ValueOf<typeof FindingSource>;

export const LiveEventKind = {
  DocumentProcessing: 0,
  AssistantAnswer: 1,
  ObligationDue: 2,
  ObligationOverdue: 3,
  ObligationSuggestions: 4,
  ObligationChanges: 5,
} as const;
export type LiveEventKind = ValueOf<typeof LiveEventKind>;

/** ContractExpiry and RenewalNoticeDeadline are derived from the contract fields; Custom is entered by a person. */
export const ObligationKind = { Custom: 0, ContractExpiry: 1, RenewalNoticeDeadline: 2 } as const;
export type ObligationKind = ValueOf<typeof ObligationKind>;

/** Proposal: suggested by the AI from a clause and approved by a person; edited like a manual one. */
export const ObligationSource = { Derived: 0, Manual: 1, Proposal: 2 } as const;
export type ObligationSource = ValueOf<typeof ObligationSource>;

/** Overdue is not a status: an open obligation whose due date has passed. */
export const ObligationStatus = { Open: 0, Completed: 1, Dismissed: 2 } as const;
export type ObligationStatus = ValueOf<typeof ObligationStatus>;

export const ObligationRecurrence = { None: 0, Monthly: 1, Quarterly: 2, Yearly: 3 } as const;
export type ObligationRecurrence = ValueOf<typeof ObligationRecurrence>;

/** What an obligation is about; drives the default priority of an AI suggestion. */
export const ObligationCategory = {
  Other: 0,
  Renewal: 1,
  Termination: 2,
  Pricing: 3,
  Payment: 4,
  Delivery: 5,
  Sla: 6,
  Reporting: 7,
  Maintenance: 8,
  Compliance: 9,
  Penalties: 10,
  Confidentiality: 11,
  Insurance: 12,
  Audit: 13,
} as const;
export type ObligationCategory = ValueOf<typeof ObligationCategory>;

/** What a change of the contract fields would do to an obligation computed from them. */
export const ObligationChangeKind = { Reschedule: 0, Remove: 1 } as const;
export type ObligationChangeKind = ValueOf<typeof ObligationChangeKind>;

export const ObligationPriority = { Low: 0, Medium: 1, High: 2 } as const;
export type ObligationPriority = ValueOf<typeof ObligationPriority>;

/** Which side of the contract must act: the workspace's company, the other party, or both. */
export const ResponsibleParty = { Unknown: 0, Us: 1, Counterparty: 2, Both: 3 } as const;
export type ResponsibleParty = ValueOf<typeof ResponsibleParty>;

/** Only a person's approval turns an AI suggestion into an obligation. */
export const ObligationProposalStatus = {
  Pending: 0,
  NeedsReview: 1,
  Approved: 2,
  Rejected: 3,
  Superseded: 4,
} as const;
export type ObligationProposalStatus = ValueOf<typeof ObligationProposalStatus>;

/** What a reviewer should check before approving a suggestion (flags; the API sends them one by one). */
export const ProposalAmbiguity = {
  NoDate: 1,
  UnresolvedReference: 2,
  HoursDeadline: 4,
  LooseQuote: 8,
  PartyUnclear: 16,
} as const;
export type ProposalAmbiguity = ValueOf<typeof ProposalAmbiguity>;

/** What a manual obligation's date is counted from: a fixed date or a contract date field. */
export const ObligationAnchor = { FixedDate: 0, StartDate: 1, EffectiveDate: 2, EndDate: 3 } as const;
export type ObligationAnchor = ValueOf<typeof ObligationAnchor>;

export const ObligationOffsetUnit = { Days: 0, BusinessDays: 1, Months: 2 } as const;
export type ObligationOffsetUnit = ValueOf<typeof ObligationOffsetUnit>;

/** What happens to a due date on a weekend or a holiday of the workspace. */
export const BusinessDayRule = { None: 0, PreviousBusinessDay: 1, NextBusinessDay: 2 } as const;
export type BusinessDayRule = ValueOf<typeof BusinessDayRule>;

export const MessageRole = { User: 1, Assistant: 2 } as const;
export type MessageRole = ValueOf<typeof MessageRole>;

export const ProcessingRunStatus = {
  Pending: 1,
  Processing: 2,
  Completed: 3,
  CompletedWithWarnings: 4,
  Failed: 5,
} as const;
export type ProcessingRunStatus = ValueOf<typeof ProcessingRunStatus>;

export const ProcessingStage = {
  TextExtraction: 1,
  Embedding: 2,
  FieldExtraction: 3,
  RiskEvaluation: 4,
  Completed: 5,
} as const;
export type ProcessingStage = ValueOf<typeof ProcessingStage>;

export const ReviewTaskStatus = {
  Draft: 1,
  InReview: 2,
  ChangesRequested: 3,
  Approved: 4,
  Rejected: 5,
  Archived: 6,
} as const;
export type ReviewTaskStatus = ValueOf<typeof ReviewTaskStatus>;

export const RiskFindingStatus = { Open: 1, Accepted: 2, Dismissed: 3, Resolved: 4, NeedsReview: 5 } as const;
export type RiskFindingStatus = ValueOf<typeof RiskFindingStatus>;

export const RiskRuleType = {
  MissingEndDate: 1,
  AutoRenewalShortNotice: 2,
  UnlimitedLiability: 3,
  UnilateralPriceChange: 4,
  MissingDataProtection: 5,
  LongPaymentTerm: 6,
  BroadTerminationPenalty: 7,
  ConflictingDates: 8,
} as const;
export type RiskRuleType = ValueOf<typeof RiskRuleType>;

export const RiskSeverity = { Info: 1, Low: 2, Medium: 3, High: 4, Critical: 5 } as const;
export type RiskSeverity = ValueOf<typeof RiskSeverity>;

export const SearchMode = { Keyword: 1, Semantic: 2, Hybrid: 3 } as const;
export type SearchMode = ValueOf<typeof SearchMode>;

export const WorkspaceRole = {
  TenantAdmin: 1,
  ContractManager: 2,
  Reviewer: 3,
  Reader: 4,
  Auditor: 5,
  DepartmentManager: 6,
  Employee: 7,
} as const;
export type WorkspaceRole = ValueOf<typeof WorkspaceRole>;

/**
 * System.Text.Json writes enum dictionary keys as member names (`{ "Ready": 3 }`); this reads such a dictionary
 * back by value, with 0 for the members it leaves out.
 */
export const countsByName = <T extends Record<string, number>>(
  enumObject: T,
  counts: Partial<Record<string, number>> | null | undefined,
): Map<T[keyof T], number> =>
  new Map(
    (Object.keys(enumObject) as (keyof T & string)[]).map((key) => [
      enumObject[key],
      counts?.[key] ?? counts?.[key.charAt(0).toLowerCase() + key.slice(1)] ?? 0,
    ]),
  );
