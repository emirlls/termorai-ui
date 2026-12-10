import { paths } from '@/shared/config/paths';

/**
 * Router state of a link into the viewer: the quote to mark. It travels in history state rather than in the URL,
 * so contract text never ends up in server or proxy logs.
 */
export interface ViewerState {
  quote?: string | null;
  versionId?: string | null;
}

export const viewerLink = (
  documentId: string,
  page: number | null | undefined,
  quote?: string | null,
  versionId?: string | null,
) => ({
  to: paths.document(documentId, 'viewer', page ?? null),
  state: { quote, versionId } satisfies ViewerState,
});
