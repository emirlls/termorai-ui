import { RiskFindingStatus, RiskRuleType, RiskSeverity } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';

/** RiskConstants / RiskRuleUpdateDtoValidator in the API. */
export const RULE_NAME_MAX = 128;
export const RULE_DESCRIPTION_MAX = 1_000;
export const RULE_MAX_KEYWORDS = 20;
export const RULE_THRESHOLD = { min: 0, max: 3_650 } as const;
export const FINDING_COMMENT_MAX = 2_000;

export const severityTone = (severity: RiskSeverity): BadgeTone => {
  switch (severity) {
    case RiskSeverity.Critical:
    case RiskSeverity.High:
      return 'danger';
    case RiskSeverity.Medium:
      return 'warning';
    case RiskSeverity.Low:
      return 'info';
    default:
      return 'neutral';
  }
};

export const findingStatusTone = (status: RiskFindingStatus): BadgeTone => {
  switch (status) {
    case RiskFindingStatus.Open:
      return 'accent';
    case RiskFindingStatus.NeedsReview:
      return 'warning';
    case RiskFindingStatus.Resolved:
      return 'success';
    default:
      return 'neutral';
  }
};

/** Rules that compare a duration to a day limit (the evaluator's ThresholdDays). */
export const usesThreshold = (type: RiskRuleType) =>
  type === RiskRuleType.AutoRenewalShortNotice || type === RiskRuleType.LongPaymentTerm;

/** Rules that look for phrases, to which a workspace may add its own. */
export const usesKeywords = (type: RiskRuleType) =>
  type === RiskRuleType.UnlimitedLiability ||
  type === RiskRuleType.UnilateralPriceChange ||
  type === RiskRuleType.MissingDataProtection ||
  type === RiskRuleType.BroadTerminationPenalty;

/** Statuses a reviewer may move a finding to. */
export const FINDING_STATUSES = [
  RiskFindingStatus.Open,
  RiskFindingStatus.NeedsReview,
  RiskFindingStatus.Accepted,
  RiskFindingStatus.Dismissed,
  RiskFindingStatus.Resolved,
] as const;
