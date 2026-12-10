import type { BadgeTone } from '@/shared/ui/Badge';
import { DocumentStatus, ProcessingStage } from '@/shared/domain/enums';

/** The pipeline still works on the document: a later poll or live event changes it. */
export const isProcessing = (status: DocumentStatus) =>
  status === DocumentStatus.Uploaded ||
  status === DocumentStatus.Queued ||
  status === DocumentStatus.Extracting ||
  status === DocumentStatus.Indexing ||
  status === DocumentStatus.Analyzing;

/** Only these may be retried (the API refuses the others). */
export const isRetryable = (status: DocumentStatus) =>
  status === DocumentStatus.Failed || status === DocumentStatus.PartiallyReady;

export const documentStatusTone = (status: DocumentStatus): BadgeTone => {
  switch (status) {
    case DocumentStatus.Ready:
      return 'success';
    case DocumentStatus.PartiallyReady:
      return 'warning';
    case DocumentStatus.Failed:
      return 'danger';
    case DocumentStatus.Archived:
      return 'outline';
    default:
      return 'info';
  }
};

/** The stages a run goes through, in order (Completed is the end state, not a stage of work). */
export const PIPELINE_STAGES = [
  ProcessingStage.TextExtraction,
  ProcessingStage.Embedding,
  ProcessingStage.FieldExtraction,
  ProcessingStage.RiskEvaluation,
] as const;

/** The stages a run goes through: an index-only run (a general document) ends after embedding. */
export const pipelineStages = (indexOnly: boolean): readonly ProcessingStage[] =>
  indexOnly ? PIPELINE_STAGES.slice(0, 2) : PIPELINE_STAGES;

export type StageState = 'done' | 'current' | 'failed' | 'pending';

/**
 * Where each stage of a run stands: stages before the run's stage are done, the run's stage is current (or failed
 * when the run failed there), the rest are pending. A completed run has every stage done.
 */
export const stageStates = (
  stage: ProcessingStage,
  failed: boolean,
  stages: readonly ProcessingStage[] = PIPELINE_STAGES,
): StageState[] =>
  stages.map((item) => {
    if (stage === ProcessingStage.Completed || item < stage) return 'done';
    if (item === stage) return failed ? 'failed' : 'current';
    return 'pending';
  });
