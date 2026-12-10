import type { FindingSource, RiskFindingStatus, RiskRuleType, RiskSeverity } from '@/shared/domain/enums';

export interface RiskEvidence {
  fieldKey: string | null;
  value: string | null;
  excerpt: string | null;
  pageNumber: number | null;
  chunkId: string | null;
}

export interface RiskFinding {
  id: string;
  documentId: string;
  documentVersionId: string;
  documentTitle: string | null;
  source: FindingSource;
  ruleId: string | null;
  ruleVersion: number | null;
  ruleType: RiskRuleType | null;
  severity: RiskSeverity;
  /** Key of the API's text, e.g. `Risk:LongPaymentTerm`, filled with `messageArguments`. */
  messageCode: string;
  messageArguments: Record<string, string>;
  evidence: RiskEvidence[];
  affectedFieldKey: string | null;
  status: RiskFindingStatus;
  assigneeUserId: string | null;
  comment: string | null;
  creationTime: string;
}

export interface RiskFindingListInput {
  status?: RiskFindingStatus;
  minSeverity?: RiskSeverity;
  assignedToMe?: boolean;
  skipCount?: number;
  maxResultCount?: number;
}

export interface RiskRule {
  id: string;
  ruleType: RiskRuleType;
  name: string;
  description: string | null;
  severity: RiskSeverity;
  isEnabled: boolean;
  /** Raised by every change; findings keep the version that produced them. */
  version: number;
  thresholdDays: number | null;
  extraKeywords: string[];
}

export interface RiskRuleUpdateInput {
  name: string;
  description: string | null;
  severity: RiskSeverity;
  isEnabled: boolean;
  thresholdDays: number | null;
  extraKeywords: string[];
}
