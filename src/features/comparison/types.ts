import type { ChangeType, RiskRuleType, RiskSeverity } from '@/shared/domain/enums';

export interface SectionChange {
  /** Stable key of the change between the two versions; used to mark it reviewed. */
  changeKey: string;
  changeType: ChangeType;
  heading: string | null;
  baseText: string | null;
  targetText: string | null;
  basePage: number | null;
  targetPage: number | null;
  /** 0–1 text similarity of the matched sections. */
  similarity: number;
  isReviewed: boolean;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
}

export interface FieldChange {
  fieldKey: string;
  baseValue: string | null;
  targetValue: string | null;
  changeType: ChangeType;
}

export interface FindingChange {
  ruleType: RiskRuleType | null;
  severity: RiskSeverity;
  messageCode: string;
  changeType: ChangeType;
}

export interface VersionComparison {
  documentId: string;
  baseVersionId: string;
  targetVersionId: string;
  baseVersionNumber: number;
  targetVersionNumber: number;
  changes: SectionChange[];
  fieldChanges: FieldChange[];
  findingChanges: FindingChange[];
}

export interface ComparisonInput {
  baseVersionId: string;
  targetVersionId: string;
  includeUnchanged?: boolean;
}
