import type {
  ClauseType,
  ExtractionQuality,
  FieldReviewAction,
  FieldReviewStatus,
  FieldValueType,
} from '@/shared/domain/enums';

export interface ExtractedField {
  id: string;
  /** Key of the contract-fields schema, e.g. EndDate (labels live in `fields.*`). */
  fieldKey: string;
  valueType: FieldValueType;
  /** What the model read; never shown as verified. */
  aiValue: string | null;
  /** The quote the model's value rests on, checked against the document by the AI service. */
  aiEvidence: string | null;
  pageNumber: number | null;
  chunkId: string | null;
  quality: ExtractionQuality | null;
  model: string;
  promptVersion: string;
  schemaVersion: string;
  reviewStatus: FieldReviewStatus;
  humanValue: string | null;
  /** The value the rules use: the human's when reviewed, else the AI's. */
  effectiveValue: string | null;
  reviewNote: string | null;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  /** A newer version produced a different AI value after the field was reviewed. */
  aiChangedSinceReview: boolean;
}

export interface ExtractedClause {
  id: string;
  clauseType: ClauseType;
  heading: string | null;
  excerpt: string;
  pageNumber: number | null;
  chunkId: string | null;
  quality: ExtractionQuality;
}

export interface DocumentExtraction {
  documentId: string;
  documentVersionId: string;
  versionNumber: number;
  schemaVersion: string;
  fields: ExtractedField[];
  clauses: ExtractedClause[];
}

export interface FieldReviewInput {
  action: FieldReviewAction;
  value?: string | null;
  note?: string | null;
}
