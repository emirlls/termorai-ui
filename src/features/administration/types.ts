import type { AiOperation, ProcessingRunStatus, ProcessingStage } from '@/shared/domain/enums';

export interface ProcessingFailure {
  runId: string;
  documentId: string;
  documentVersionId: string;
  correlationId: string;
  stage: ProcessingStage;
  status: ProcessingRunStatus;
  failureCode: string | null;
  warnings: string[];
  completedAt: string | null;
}

export interface ProcessingHealth {
  /** Run counts by ProcessingRunStatus member name. */
  counts: Partial<Record<string, number>>;
  recentFailures: ProcessingFailure[];
}

export interface ModelProfile {
  ready: boolean;
  chatModel: string | null;
  embeddingModel: string | null;
  embeddingDimensions: number;
  pipelineVersion: string;
  extractionSchemaVersion: string;
}

export interface AiUsageOperation {
  operation: AiOperation;
  calls: number;
  failures: number;
  averageDurationMilliseconds: number;
  maxDurationMilliseconds: number;
}

export interface AiUsage {
  days: number;
  operations: AiUsageOperation[];
}
