import { describe, expect, it } from 'vitest';
import { countsByName, DocumentStatus, RiskSeverity } from '@/shared/domain/enums';
import { enumName, enumValues } from './enums';

describe('enum helpers', () => {
  it('names a value', () => {
    expect(enumName(DocumentStatus, DocumentStatus.PartiallyReady)).toBe('PartiallyReady');
  });

  it('lists values in declaration order', () => {
    expect(enumValues(RiskSeverity)).toEqual([1, 2, 3, 4, 5]);
  });

  it('rejects unknown values', () => {
    expect(() => enumName(RiskSeverity, 99 as RiskSeverity)).toThrow();
  });
});

describe('countsByName', () => {
  it('reads a dictionary keyed by member names, with 0 for missing members', () => {
    const counts = countsByName(RiskSeverity, { High: 2, critical: 1 });
    expect(counts.get(RiskSeverity.High)).toBe(2);
    expect(counts.get(RiskSeverity.Critical)).toBe(1);
    expect(counts.get(RiskSeverity.Info)).toBe(0);
  });

  it('treats a missing dictionary as all zeros', () => {
    expect([...countsByName(RiskSeverity, null).values()]).toEqual([0, 0, 0, 0, 0]);
  });
});
