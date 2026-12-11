import type { Obligation } from '@/features/obligations/types';

export interface UpcomingContract {
  documentId: string;
  title: string;
  collectionId: string;
  /** EndDate or a renewal/notice date the countdown refers to. */
  fieldKey: string;
  /** Calendar date (DateOnly). */
  date: string;
  daysLeft: number;
  /** The date was confirmed or corrected by a person; otherwise it is the model's reading. */
  isHumanVerified: boolean;
}

export interface Dashboard {
  totalDocuments: number;
  /** Counts by DocumentStatus member name. */
  documentsByStatus: Partial<Record<string, number>>;
  /** Open findings by RiskSeverity member name. */
  openFindingsBySeverity: Partial<Record<string, number>>;
  upcomingExpirations: UpcomingContract[];
  myOpenReviewTasks: number;
  /** Open obligations past their due date. */
  overdueObligations: number;
  /** Open obligations due in the next 30 days, soonest first. */
  upcomingObligations: Obligation[];
  /** AI-suggested obligations waiting for a decision; 0 for users who do not review them. */
  pendingObligationSuggestions: number;
  /** Obligations whose contract fields changed and wait for a decision; 0 for users who cannot decide. */
  pendingObligationChanges: number;
}
