import type { ReviewTaskStatus } from '@/shared/domain/enums';

export interface ReviewTask {
  id: string;
  documentId: string;
  documentVersionId: string;
  collectionId: string;
  documentTitle: string | null;
  title: string;
  status: ReviewTaskStatus;
  assigneeUserId: string | null;
  dueDate: string | null;
  creationTime: string;
  creatorId: string | null;
}

export interface ReviewComment {
  id: string;
  authorUserId: string;
  text: string;
  createdAt: string;
}

export interface ReviewStateChange {
  fromStatus: ReviewTaskStatus;
  toStatus: ReviewTaskStatus;
  changedByUserId: string;
  note: string | null;
  changedAt: string;
}

export interface ReviewTaskDetail {
  task: ReviewTask;
  comments: ReviewComment[];
  history: ReviewStateChange[];
}

export interface ReviewTaskListInput {
  status?: ReviewTaskStatus;
  assignedToMe?: boolean;
  documentId?: string;
  skipCount?: number;
  maxResultCount?: number;
}

export interface ReviewTaskCreateInput {
  documentId: string;
  title: string;
  assigneeUserId: string | null;
  dueDate: string | null;
}
