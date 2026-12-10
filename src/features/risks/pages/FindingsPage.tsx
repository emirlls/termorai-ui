import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { RiskFindingStatus, RiskSeverity } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { FindingCard } from '../components/FindingCard';
import { RiskDisclaimer } from '../components/RiskDisclaimer';
import { FINDING_STATUSES } from '../model/risk';
import { useFindings } from '../queries';

/** Possible issues across the documents the user may read, open ones first by default. */
export default function FindingsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('findings.title'));
  const [status, setStatus] = useState<RiskFindingStatus | ''>(RiskFindingStatus.Open);
  const [minSeverity, setMinSeverity] = useState<RiskSeverity | ''>('');
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [page, setPage] = useState(1);
  const findings = useFindings({
    status: status === '' ? undefined : status,
    minSeverity: minSeverity === '' ? undefined : minSeverity,
    assignedToMe,
    ...pageRequest(page),
  });

  return (
    <div className="space-y-6">
      <PageHeader icon={<ShieldAlert />} title={t('findings.title')} description={t('findings.subtitle')} />
      <RiskDisclaimer />
      <Toolbar>
        <Select
          aria-label={t('findings.status')}
          className="w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value === '' ? '' : (Number(e.target.value) as RiskFindingStatus));
            setPage(1);
          }}
        >
          <option value="">{t('findings.allStatuses')}</option>
          {FINDING_STATUSES.map((value) => (
            <option key={value} value={value}>
              {t(`enums.RiskFindingStatus.${enumName(RiskFindingStatus, value)}`)}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('findings.minSeverity')}
          className="w-auto"
          value={minSeverity}
          onChange={(e) => {
            setMinSeverity(e.target.value === '' ? '' : (Number(e.target.value) as RiskSeverity));
            setPage(1);
          }}
        >
          <option value="">{t('findings.anySeverity')}</option>
          {enumValues(RiskSeverity).map((value) => (
            <option key={value} value={value}>
              {t('findings.atLeast', { severity: t(`enums.RiskSeverity.${enumName(RiskSeverity, value)}`) })}
            </option>
          ))}
        </Select>
        <Checkbox
          checked={assignedToMe}
          onCheckedChange={(checked) => {
            setAssignedToMe(checked);
            setPage(1);
          }}
          label={t('findings.assignedToMe')}
        />
      </Toolbar>

      {findings.isPending ? (
        <Skeleton className="h-72" />
      ) : findings.isError ? (
        <ErrorState error={findings.error} onRetry={() => findings.refetch()} />
      ) : findings.data.items.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck />}
          title={t('findings.empty')}
          description={t('findings.emptyText')}
        />
      ) : (
        <div className="space-y-4">
          {findings.data.items.map((finding) => (
            <FindingCard key={finding.id} finding={finding} showDocument />
          ))}
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={findings.data.totalCount}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
