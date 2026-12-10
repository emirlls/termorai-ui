import { describe, expect, it } from 'vitest';
import { RiskFindingStatus, RiskRuleType, RiskSeverity } from '@/shared/domain/enums';
import { findingStatusTone, severityTone, usesKeywords, usesThreshold } from './risk';

describe('risk model', () => {
  it('ranks severity tones', () => {
    expect(severityTone(RiskSeverity.Critical)).toBe('danger');
    expect(severityTone(RiskSeverity.Medium)).toBe('warning');
    expect(severityTone(RiskSeverity.Info)).toBe('neutral');
  });

  it('keeps open findings visible', () => {
    expect(findingStatusTone(RiskFindingStatus.Open)).toBe('accent');
    expect(findingStatusTone(RiskFindingStatus.Resolved)).toBe('success');
  });

  it('offers only the parameters a rule reads', () => {
    expect(usesThreshold(RiskRuleType.LongPaymentTerm)).toBe(true);
    expect(usesThreshold(RiskRuleType.MissingEndDate)).toBe(false);
    expect(usesKeywords(RiskRuleType.UnlimitedLiability)).toBe(true);
    expect(usesKeywords(RiskRuleType.ConflictingDates)).toBe(false);
  });
});
