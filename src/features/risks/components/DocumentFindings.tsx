import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { useDocumentFindings } from '../queries';
import { FindingCard } from './FindingCard';
import { RiskDisclaimer } from './RiskDisclaimer';

/** The current version's possible issues, most severe first. */
export function DocumentFindings({ documentId }: { documentId: string }) {
  const { t } = useTranslation();
  const findings = useDocumentFindings(documentId);

  if (findings.isPending) return <Skeleton className="h-64" />;
  if (findings.isError) return <ErrorState error={findings.error} onRetry={() => findings.refetch()} />;

  const sorted = [...findings.data].sort((a, b) => b.severity - a.severity);
  return (
    <div className="space-y-4">
      <RiskDisclaimer />
      {sorted.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck />}
          title={t('findings.noneForDocument')}
          description={t('findings.noneForDocumentText')}
        />
      ) : (
        sorted.map((finding) => <FindingCard key={finding.id} finding={finding} />)
      )}
    </div>
  );
}
