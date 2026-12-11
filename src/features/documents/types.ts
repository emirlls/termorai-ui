import type { DocumentStatus, ProcessingRunStatus, ProcessingStage } from '@/shared/domain/enums';

export interface ContractDocument {
  id: string;
  collectionId: string;
  title: string;
  status: DocumentStatus;
  currentVersionId: string | null;
  versionCount: number;
  language: string | null;
  ownerUserId: string;
  creationTime: string;
  lastModificationTime: string | null;
  archivedAt: string | null;
  /** The department responsible for the contract and its obligations. */
  departmentId: string | null;
}

export interface DocumentVersion {
  id: string;
  versionNumber: number;
  fileName: string;
  contentType: string;
  sizeInBytes: number;
  sha256: string;
  pageCount: number | null;
  language: string | null;
  uploadedByUserId: string;
  uploadedAt: string;
}

export interface ProcessingStageAttempt {
  stage: ProcessingStage;
  attempt: number;
  startedAt: string;
  finishedAt: string | null;
  /** null while the attempt runs. */
  succeeded: boolean | null;
  failureCode: string | null;
}

export interface ProcessingRun {
  id: string;
  documentVersionId: string;
  correlationId: string;
  pipelineVersion: string;
  stage: ProcessingStage;
  /** A general document: text and indexing only, no contract fields or risk findings. */
  indexOnly: boolean;
  status: ProcessingRunStatus;
  attemptCount: number;
  nextAttemptAt: string;
  startedAt: string | null;
  completedAt: string | null;
  failureCode: string | null;
  /** Warning codes (`Warning:<code>` texts of the API), e.g. LowTextDensity. */
  warnings: string[];
  parserVersion: string | null;
  embeddingModel: string | null;
  extractionModel: string | null;
  extractionPromptVersion: string | null;
  extractionSchemaVersion: string | null;
  attempts: ProcessingStageAttempt[];
}

export interface ContractDocumentDetail {
  document: ContractDocument;
  /** Newest first. */
  versions: DocumentVersion[];
  /** The latest processing run of the current version. */
  currentProcessing: ProcessingRun | null;
}

export interface DocumentPage {
  /** null for formats without pages (DOCX). */
  pageNumber: number | null;
  text: string;
}

export interface DocumentPages {
  documentVersionId: string;
  versionNumber: number;
  pages: DocumentPage[];
}

export interface DocumentListInput {
  collectionId?: string;
  status?: DocumentStatus;
  filter?: string;
  includeArchived?: boolean;
  skipCount?: number;
  maxResultCount?: number;
}
