import { describe, expect, it } from 'vitest';
import { DocumentStatus, ProcessingStage } from '@/shared/domain/enums';
import { documentStatusTone, isProcessing, isRetryable, pipelineStages, stageStates } from './status';

describe('document status', () => {
  it('knows which statuses still change on their own', () => {
    expect(isProcessing(DocumentStatus.Queued)).toBe(true);
    expect(isProcessing(DocumentStatus.Analyzing)).toBe(true);
    expect(isProcessing(DocumentStatus.Ready)).toBe(false);
    expect(isProcessing(DocumentStatus.Failed)).toBe(false);
  });

  it('allows a retry only after a failure or a partial result', () => {
    expect(isRetryable(DocumentStatus.Failed)).toBe(true);
    expect(isRetryable(DocumentStatus.PartiallyReady)).toBe(true);
    expect(isRetryable(DocumentStatus.Ready)).toBe(false);
  });

  it('marks a partial result as a warning, not a success', () => {
    expect(documentStatusTone(DocumentStatus.PartiallyReady)).toBe('warning');
    expect(documentStatusTone(DocumentStatus.Ready)).toBe('success');
  });
});

describe('stageStates', () => {
  it('marks earlier stages done and the current one running', () => {
    expect(stageStates(ProcessingStage.FieldExtraction, false)).toEqual([
      'done',
      'done',
      'current',
      'pending',
    ]);
  });

  it('marks the stage a run failed in', () => {
    expect(stageStates(ProcessingStage.Embedding, true)).toEqual(['done', 'failed', 'pending', 'pending']);
  });

  it('marks every stage done for a completed run', () => {
    expect(stageStates(ProcessingStage.Completed, false)).toEqual(['done', 'done', 'done', 'done']);
  });
});

describe('pipelineStages', () => {
  it('ends an index-only run after embedding', () => {
    const stages = pipelineStages(true);
    expect(stages).toEqual([ProcessingStage.TextExtraction, ProcessingStage.Embedding]);
    expect(stageStates(ProcessingStage.Completed, false, stages)).toEqual(['done', 'done']);
  });
});
