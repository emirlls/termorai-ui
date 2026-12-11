import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { ObligationProposalStatus } from '@/shared/domain/enums';
import { DocumentPermissions, ObligationPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { ProposalCard } from '../components/ProposalCard';
import { useProposals } from '../queries';

/** The review center: obligations the AI suggested from every readable contract, waiting ones by default. */
export default function SuggestionsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('suggestions.title'));
  const permissions = useWorkspacePermissions();
  const [status, setStatus] = useState<ObligationProposalStatus | ''>('');
  const [page, setPage] = useState(1);
  const proposals = useProposals({ status: status === '' ? undefined : status, ...pageRequest(page) });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Sparkles />}
        title={t('suggestions.title')}
        description={t('suggestions.subtitle')}
      />
      <Toolbar>
        <Select
          aria-label={t('suggestions.status')}
          className="w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value === '' ? '' : (Number(e.target.value) as ObligationProposalStatus));
            setPage(1);
          }}
        >
          <option value="">{t('suggestions.waiting')}</option>
          {enumValues(ObligationProposalStatus).map((value) => (
            <option key={value} value={value}>
              {t(`enums.ObligationProposalStatus.${enumName(ObligationProposalStatus, value)}`)}
            </option>
          ))}
        </Select>
      </Toolbar>
      <p className="text-xs text-subtle">{t('suggestions.disclaimer')}</p>
      {proposals.isPending ? (
        <Skeleton className="h-72" />
      ) : proposals.isError ? (
        <ErrorState error={proposals.error} onRetry={() => proposals.refetch()} />
      ) : proposals.data.items.length === 0 ? (
        <EmptyState
          icon={<Sparkles />}
          title={t('suggestions.empty')}
          description={t('suggestions.emptyText')}
        />
      ) : (
        <>
          <div className="space-y-4">
            {proposals.data.items.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                showDocument
                canReview
                canApprove={permissions.has(ObligationPermissions.Manage)}
                canReadDocument={permissions.has(DocumentPermissions.Default)}
              />
            ))}
          </div>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={proposals.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
