import { FileText, Upload } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useCollectionOptions } from '@/features/collections/queries';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { DocumentStatus } from '@/shared/domain/enums';
import { DocumentPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchField } from '@/shared/ui/SearchField';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { DocumentList } from '../components/DocumentList';
import { UploadDocumentDialog } from '../components/UploadDocumentDialog';
import { useDocuments } from '../queries';

export default function DocumentsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('documents.title'));
  const [filter, setFilter] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [status, setStatus] = useState<DocumentStatus | ''>('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [uploading, setUploading] = useState(false);
  const search = useDebouncedValue(filter.trim());
  const collections = useCollectionOptions();
  const documents = useDocuments({
    filter: search || undefined,
    collectionId: collectionId || undefined,
    status: status === '' ? undefined : status,
    includeArchived,
    ...pageRequest(page),
  });
  const filtered = !!search || !!collectionId || status !== '';
  const resetPage =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<FileText />}
        title={t('documents.title')}
        description={t('documents.subtitle')}
        actions={
          <Can permission={DocumentPermissions.Upload}>
            <Button onClick={() => setUploading(true)}>
              <Upload /> {t('documents.upload')}
            </Button>
          </Can>
        }
      />

      <Toolbar>
        <SearchField
          value={filter}
          onChange={resetPage(setFilter)}
          placeholder={t('documents.searchPlaceholder')}
          className="sm:max-w-xs"
        />
        <Select
          aria-label={t('documents.collection')}
          className="w-auto"
          value={collectionId}
          onChange={(e) => resetPage(setCollectionId)(e.target.value)}
        >
          <option value="">{t('documents.allCollections')}</option>
          {collections.data?.items.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t('documents.status')}
          className="w-auto"
          value={status}
          onChange={(e) =>
            resetPage(setStatus)(e.target.value === '' ? '' : (Number(e.target.value) as DocumentStatus))
          }
        >
          <option value="">{t('documents.allStatuses')}</option>
          {enumValues(DocumentStatus).map((value) => (
            <option key={value} value={value}>
              {t(`enums.DocumentStatus.${enumName(DocumentStatus, value)}`)}
            </option>
          ))}
        </Select>
        <Checkbox
          checked={includeArchived}
          onCheckedChange={resetPage(setIncludeArchived)}
          label={t('documents.includeArchived')}
        />
      </Toolbar>

      {documents.isPending ? (
        <Skeleton className="h-72" />
      ) : documents.isError ? (
        <ErrorState error={documents.error} onRetry={() => documents.refetch()} />
      ) : documents.data.items.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title={filtered ? t('documents.noMatch') : t('documents.empty')}
          description={filtered ? undefined : t('documents.emptyText')}
        />
      ) : (
        <>
          <DocumentList documents={documents.data.items} />
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={documents.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}

      <UploadDocumentDialog open={uploading} onOpenChange={setUploading} />
    </div>
  );
}
