import { Archive, FileText, FolderKanban, Pencil, Upload } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Can } from '@/features/auth/components/Can';
import { DocumentList } from '@/features/documents/components/DocumentList';
import { UploadDocumentDialog } from '@/features/documents/components/UploadDocumentDialog';
import { useDocuments } from '@/features/documents/queries';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { CollectionVisibility } from '@/shared/domain/enums';
import { CollectionPermissions, DocumentPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, SectionTitle, Skeleton } from '@/shared/ui/States';
import { CollectionAccessCard } from '../components/CollectionAccessCard';
import { CollectionBadges } from '../components/CollectionBadges';
import { CollectionFormDialog } from '../components/CollectionFormDialog';
import { useArchiveCollection, useCollection } from '../queries';

export default function CollectionDetailPage() {
  const { t } = useTranslation();
  const { collectionId = '' } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const collection = useCollection(collectionId);
  const archive = useArchiveCollection();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const documents = useDocuments({ collectionId, ...pageRequest(page) });
  useDocumentTitle(collection.data?.name ?? t('collections.title'));

  if (collection.isPending) return <Skeleton className="h-96" />;
  if (collection.isError) return <ErrorState error={collection.error} onRetry={() => collection.refetch()} />;
  const data = collection.data;

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.collections, label: t('collections.title') }}
        icon={<FolderKanban />}
        title={data.name}
        description={data.description ?? undefined}
        actions={
          !data.isArchived && (
            <Can permission={CollectionPermissions.Manage}>
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil /> {t('common.edit')}
              </Button>
              <Button
                variant="danger-ghost"
                loading={archive.isPending}
                onClick={async () => {
                  const ok = await confirm({
                    title: t('collections.archiveTitle'),
                    description: t('collections.archiveText', { name: data.name }),
                    confirmLabel: t('collections.archive'),
                    tone: 'danger',
                  });
                  if (ok) archive.mutate(data.id, { onSuccess: () => navigate(paths.collections) });
                }}
              >
                <Archive /> {t('collections.archive')}
              </Button>
            </Can>
          )
        }
      >
        <div className="mt-3 flex flex-wrap gap-2">
          <CollectionBadges collection={data} />
        </div>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          <SectionTitle
            action={
              !data.isArchived && (
                <Can permission={DocumentPermissions.Upload}>
                  <Button size="sm" onClick={() => setUploading(true)}>
                    <Upload /> {t('documents.upload')}
                  </Button>
                </Can>
              )
            }
          >
            {t('documents.title')}
          </SectionTitle>
          {documents.isPending ? (
            <Skeleton className="h-48" />
          ) : documents.isError ? (
            <ErrorState error={documents.error} onRetry={() => documents.refetch()} />
          ) : documents.data.items.length === 0 ? (
            <EmptyState icon={<FileText />} title={t('collections.noDocuments')} />
          ) : (
            <>
              <DocumentList documents={documents.data.items} showCollection={false} />
              <Pagination
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
                totalCount={documents.data.totalCount}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
        <CollectionAccessCard
          collectionId={data.id}
          archived={data.isArchived}
          openToAll={data.visibility === CollectionVisibility.AllMembers}
        />
      </div>

      {editing && <CollectionFormDialog collection={data} onClose={() => setEditing(false)} />}
      <UploadDocumentDialog open={uploading} onOpenChange={setUploading} collectionId={data.id} />
    </div>
  );
}
