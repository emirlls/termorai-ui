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
}
