import type { QueryKey } from '@tanstack/react-query';
import { LiveEventKind } from '@/shared/domain/enums';

/** Background AI work of the user reached its final state (as `LiveEventDto` on the server). */
export interface LiveEvent {
  kind: LiveEventKind;
  subjectId: string;
  subject: string | null;
  succeeded: boolean;
  failureCode: string | null;
  tenantId: string | null;
}

/**
 * The query roots each kind of work changes. A processed document changes its status, its fields and findings,
 * the workspace's overview and comparisons; an answer changes its conversation. Every feature keys its queries
 * `[root, tenantId, …]`, so a root covers all workspaces.
 */
const workKeys: Record<LiveEventKind, QueryKey[]> = {
  [LiveEventKind.DocumentProcessing]: [
    ['documents'],
    ['extraction'],
    ['risks'],
    ['comparison'],
    ['dashboard'],
    ['administration'],
  ],
  [LiveEventKind.AssistantAnswer]: [['conversations']],
};

/** The queries an event changes: the screens of its work, and the notifications. */
export const invalidationKeys = (event: Pick<LiveEvent, 'kind'>): QueryKey[] => [
  ...workKeys[event.kind],
  ['notifications'],
];
