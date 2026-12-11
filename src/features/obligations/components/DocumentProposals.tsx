import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { ObligationProposalStatus } from '@/shared/domain/enums';
import { DocumentPermissions, ObligationPermissions } from '@/shared/domain/permissions';
import { ErrorState, SectionTitle, Skeleton } from '@/shared/ui/States';
import { useDocumentProposals } from '../queries';
import { ProposalCard } from './ProposalCard';

/** What the AI suggested from this contract's current version: undecided first, then a count of the decided. */
export function DocumentProposals({ documentId, archived }: { documentId: string; archived: boolean }) {
  const { t } = useTranslation();
  const permissions = useWorkspacePermissions();
  const canReview = permissions.has(ObligationPermissions.Review);
  const proposals = useDocumentProposals(documentId, canReview);

  if (!canReview) return null;
  if (proposals.isPending) return <Skeleton className="h-32" />;
  if (proposals.isError) return <ErrorState error={proposals.error} onRetry={() => proposals.refetch()} />;
  if (proposals.data.length === 0) return null;

  const waiting = proposals.data.filter(
    (p) => p.status === ObligationProposalStatus.Pending || p.status === ObligationProposalStatus.NeedsReview,
  );
  const approved = proposals.data.filter((p) => p.status === ObligationProposalStatus.Approved).length;
  const rejected = proposals.data.filter((p) => p.status === ObligationProposalStatus.Rejected).length;

  return (
    <div className="space-y-4">
      <SectionTitle>
        <span className="inline-flex items-center gap-2">
          <Sparkles className="size-4 text-primary" /> {t('suggestions.forDocument')}
        </span>
      </SectionTitle>
      <p className="text-sm text-muted">{t('suggestions.forDocumentText')}</p>
      {waiting.map((proposal) => (
        <ProposalCard
          key={proposal.id}
          proposal={proposal}
          canReview={!archived}
          canApprove={!archived && permissions.has(ObligationPermissions.Manage)}
          canReadDocument={permissions.has(DocumentPermissions.Default)}
        />
      ))}
      {(approved > 0 || rejected > 0) && (
        <p className="text-xs text-muted">{t('suggestions.decidedCount', { approved, rejected })}</p>
      )}
    </div>
  );
}
