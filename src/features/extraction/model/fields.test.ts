import { describe, expect, it } from 'vitest';
import { FieldReviewStatus } from '@/shared/domain/enums';
import type { ExtractedField } from '../types';
import { groupFields, isHumanReviewed, reviewProgress, reviewStatusTone } from './fields';

const field = (fieldKey: string, reviewStatus: FieldReviewStatus = FieldReviewStatus.Unreviewed) =>
  ({ id: fieldKey, fieldKey, reviewStatus }) as ExtractedField;

describe('groupFields', () => {
  it('orders fields by the schema and keeps unknown keys', () => {
    const groups = groupFields([
      field('EndDate'),
      field('Parties'),
      field('GoverningLaw'),
      field('FutureKey'),
    ]);
    expect(groups.map((group) => group.key)).toEqual(['identity', 'law']);
    expect(groups[0]!.fields.map((f) => f.fieldKey)).toEqual(['Parties', 'EndDate']);
    expect(groups[1]!.fields.map((f) => f.fieldKey)).toEqual(['GoverningLaw', 'FutureKey']);
  });
});

describe('review state', () => {
  it('never treats an AI value as reviewed', () => {
    expect(isHumanReviewed(FieldReviewStatus.Unreviewed)).toBe(false);
    expect(isHumanReviewed(FieldReviewStatus.NotFound)).toBe(false);
    expect(isHumanReviewed(FieldReviewStatus.Corrected)).toBe(true);
    expect(reviewStatusTone(FieldReviewStatus.Unreviewed)).toBe('accent');
  });

  it('counts progress over fields that have a value', () => {
    expect(
      reviewProgress([
        field('A', FieldReviewStatus.Confirmed),
        field('B'),
        field('C', FieldReviewStatus.NotFound),
      ]),
    ).toEqual({ reviewed: 1, total: 2 });
  });
});
