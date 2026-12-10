import { documentTabs, type DocumentTab } from '@/shared/config/paths';

/** Tabs that show contract analysis; a document processed for search only has nothing to show there. */
const ANALYSIS_TABS: readonly DocumentTab[] = ['fields', 'risks'];

/** The tabs of a document detail page for what the document holds and what the user may see. */
export const visibleDocumentTabs = ({ indexOnly, canReview }: { indexOnly: boolean; canReview: boolean }) =>
  documentTabs.filter(
    (tab) => !(indexOnly && ANALYSIS_TABS.includes(tab)) && (tab !== 'reviews' || canReview),
  );

/** The requested tab when it is visible; otherwise the overview, so an old link never opens an empty panel. */
export const resolveDocumentTab = (requested: string | null, visible: readonly DocumentTab[]): DocumentTab =>
  visible.includes(requested as DocumentTab) ? (requested as DocumentTab) : 'overview';
