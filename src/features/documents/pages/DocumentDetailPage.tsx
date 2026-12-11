import { Archive, FileText, MessagesSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { useCollectionNames } from '@/features/collections/queries';
import { ComparisonPanel } from '@/features/comparison/components/ComparisonPanel';
import { FieldsPanel } from '@/features/extraction/components/FieldsPanel';
import { DocumentObligations } from '@/features/obligations/components/DocumentObligations';
import { DocumentReviews } from '@/features/reviews/components/DocumentReviews';
import { DocumentFindings } from '@/features/risks/components/DocumentFindings';
import { paths } from '@/shared/config/paths';
import { DocumentStatus } from '@/shared/domain/enums';
import {
  AssistantPermissions,
  DocumentPermissions,
  ObligationPermissions,
  ReviewPermissions,
} from '@/shared/domain/permissions';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Segmented } from '@/shared/ui/Segmented';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { DocumentStatusBadge } from '../components/DocumentStatusBadge';
import { DocumentViewer } from '../components/DocumentViewer';
import { ProcessingPanel } from '../components/ProcessingPanel';
import { VersionsCard } from '../components/VersionsCard';
import { resolveDocumentTab, visibleDocumentTabs } from '../model/tabs';
import { useArchiveDocument, useDocument } from '../queries';
import type { ContractDocumentDetail } from '../types';

function Overview({ detail }: { detail: ContractDocumentDetail }) {
  const { t } = useTranslation();
  const collectionNames = useCollectionNames();
  const { document } = detail;
  const facts = [
    [t('documents.collection'), collectionNames.get(document.collectionId) ?? '–'],
    [t('documents.language'), document.language?.toUpperCase() ?? '–'],
    [t('documents.created'), formatDateTime(document.creationTime)],
    [t('documents.updated'), formatDateTime(document.lastModificationTime) || '–'],
    ...(document.archivedAt ? [[t('documents.archivedAt'), formatDateTime(document.archivedAt)]] : []),
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <ProcessingPanel documentId={document.id} status={document.status} run={detail.currentProcessing} />
        <VersionsCard
          documentId={document.id}
          versions={detail.versions}
          currentVersionId={document.currentVersionId}
          archived={document.status === DocumentStatus.Archived}
        />
      </div>
      <Card className="h-fit">
        <CardHeader title={t('documents.facts')} />
        <CardContent>
          <dl className="space-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-border/60 pb-2 last:border-0"
              >
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DocumentDetailPage() {
  const { t } = useTranslation();
  const { documentId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const permissions = useWorkspacePermissions();
  const detail = useDocument(documentId);
  const archive = useArchiveDocument();
  const page = Number(params.get('page')) || null;
  useDocumentTitle(detail.data?.document.title ?? t('documents.title'));

  if (detail.isPending) return <Skeleton className="h-96" />;
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;

  const { document } = detail.data;
  const archived = document.status === DocumentStatus.Archived;
  const visibleTabs = visibleDocumentTabs({
    indexOnly: detail.data.currentProcessing?.indexOnly ?? false,
    canReview: permissions.has(ReviewPermissions.Default),
    canSeeObligations: permissions.has(ObligationPermissions.Default),
  });
  const tab = resolveDocumentTab(params.get('tab'), visibleTabs);

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.documents, label: t('documents.title') }}
        icon={<FileText />}
        title={document.title}
        description={<DocumentStatusBadge status={document.status} />}
        actions={
          <>
            {!archived && permissions.has(AssistantPermissions.Default) && (
              <ButtonLink variant="secondary" to={paths.assistant} state={{ documentId: document.id }}>
                <MessagesSquare /> {t('documents.ask')}
              </ButtonLink>
            )}
            {!archived && (
              <Can permission={DocumentPermissions.Archive}>
                <Button
                  variant="danger-ghost"
                  loading={archive.isPending}
                  onClick={async () => {
                    const ok = await confirm({
                      title: t('documents.archiveTitle'),
                      description: t('documents.archiveText', { title: document.title }),
                      confirmLabel: t('documents.archive'),
                      tone: 'danger',
                    });
                    if (ok) archive.mutate(document.id, { onSuccess: () => navigate(paths.documents) });
                  }}
                >
                  <Archive /> {t('documents.archive')}
                </Button>
              </Can>
            )}
          </>
        }
      />

      <Segmented
        ariaLabel={t('documents.sections')}
        value={tab}
        onChange={(next) => setParams(next === 'overview' ? {} : { tab: next }, { replace: true })}
        options={visibleTabs.map((item) => ({ value: item, label: t(`documents.tabs.${item}`) }))}
        className="overflow-x-auto"
      />

      {tab === 'overview' && <Overview detail={detail.data} />}
      {tab === 'fields' && <FieldsPanel documentId={document.id} />}
      {tab === 'obligations' && (
        <DocumentObligations
          documentId={document.id}
          departmentId={document.departmentId}
          archived={archived}
        />
      )}
      {tab === 'risks' && <DocumentFindings documentId={document.id} />}
      {tab === 'viewer' && (
        <DocumentViewer
          documentId={document.id}
          versions={detail.data.versions}
          currentVersionId={document.currentVersionId}
          page={page}
        />
      )}
      {tab === 'compare' && <ComparisonPanel documentId={document.id} versions={detail.data.versions} />}
      {tab === 'reviews' && <DocumentReviews documentId={document.id} archived={archived} />}
    </div>
  );
}
