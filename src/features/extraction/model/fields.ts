import { FieldReviewStatus } from '@/shared/domain/enums';
import type { BadgeTone } from '@/shared/ui/Badge';
import type { ExtractedField } from '../types';

/** ExtractionConstants in Domain.Shared. */
export const FIELD_VALUE_MAX = 2_000;
export const FIELD_NOTE_MAX = 1_000;

/** Display order of the contract-fields-v1 schema, grouped as a reader scans a contract. */
export const FIELD_GROUPS = [
  {
    key: 'identity',
    fields: ['ContractTitle', 'ContractType', 'Parties', 'EffectiveDate', 'StartDate', 'EndDate'],
  },
  { key: 'term', fields: ['RenewalTerms', 'AutoRenewal', 'NoticePeriodDays', 'TerminationTerms'] },
  {
    key: 'money',
    fields: ['PaymentTerms', 'PaymentDays', 'PriceAdjustment', 'Penalties', 'Currency', 'ContractValue'],
  },
  {
    key: 'obligations',
    fields: [
      'LiabilityCap',
      'Indemnity',
      'Confidentiality',
      'DataProtection',
      'IntellectualProperty',
      'Assignment',
      'ForceMajeure',
    ],
  },
  { key: 'law', fields: ['GoverningLaw', 'Jurisdiction', 'DisputeResolution'] },
] as const;

export type FieldGroupKey = (typeof FIELD_GROUPS)[number]['key'];

/** Fields in schema order by group; keys the schema does not know (a newer schema) go to the end of the last group. */
export const groupFields = (fields: ExtractedField[]) => {
  const known = new Set<string>(FIELD_GROUPS.flatMap((group) => group.fields));
  const byKey = new Map(fields.map((field) => [field.fieldKey, field]));
  const groups = FIELD_GROUPS.map((group) => ({
    key: group.key as FieldGroupKey,
    fields: group.fields.map((key) => byKey.get(key)).filter((field): field is ExtractedField => !!field),
  }));
  const unknown = fields.filter((field) => !known.has(field.fieldKey));
  if (unknown.length) groups[groups.length - 1]!.fields.push(...unknown);
  return groups.filter((group) => group.fields.length > 0);
};

/** A person has looked at the value (confirmed, corrected or rejected it). */
export const isHumanReviewed = (status: FieldReviewStatus) =>
  status === FieldReviewStatus.Confirmed ||
  status === FieldReviewStatus.Corrected ||
  status === FieldReviewStatus.Rejected;

export const reviewStatusTone = (status: FieldReviewStatus): BadgeTone => {
  switch (status) {
    case FieldReviewStatus.Confirmed:
    case FieldReviewStatus.Corrected:
      return 'success';
    case FieldReviewStatus.Rejected:
      return 'danger';
    case FieldReviewStatus.NotFound:
      return 'neutral';
    default:
      return 'accent';
  }
};

/** How many fields still wait for a human, of the fields that have a value to review. */
export const reviewProgress = (fields: ExtractedField[]) => {
  const reviewable = fields.filter((field) => field.reviewStatus !== FieldReviewStatus.NotFound);
  return {
    reviewed: reviewable.filter((field) => isHumanReviewed(field.reviewStatus)).length,
    total: reviewable.length,
  };
};
