import { FolderKanban, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { CollectionPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchField } from '@/shared/ui/SearchField';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { CollectionBadges } from '../components/CollectionBadges';
import { CollectionFormDialog } from '../components/CollectionFormDialog';
import { useCollections } from '../queries';

export default function CollectionsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('collections.title'));
  const [filter, setFilter] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const search = useDebouncedValue(filter.trim());
  const collections = useCollections({ filter: search || undefined, includeArchived, ...pageRequest(page) });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<FolderKanban />}
        title={t('collections.title')}
        description={t('collections.subtitle')}
        actions={
          <Can permission={CollectionPermissions.Manage}>
            <Button onClick={() => setCreating(true)}>
              <Plus /> {t('collections.create')}
            </Button>
          </Can>
        }
      />
      <Toolbar>
        <SearchField
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          placeholder={t('collections.searchPlaceholder')}
          className="sm:max-w-xs"
        />
        <Checkbox
          checked={includeArchived}
          onCheckedChange={(checked) => {
            setIncludeArchived(checked);
            setPage(1);
          }}
          label={t('collections.includeArchived')}
        />
      </Toolbar>
      {collections.isPending ? (
        <Skeleton className="h-72" />
      ) : collections.isError ? (
        <ErrorState error={collections.error} onRetry={() => collections.refetch()} />
      ) : collections.data.items.length === 0 ? (
        <EmptyState
          icon={<FolderKanban />}
          title={search ? t('collections.noMatch') : t('collections.empty')}
          description={search ? undefined : t('collections.emptyText')}
        />
      ) : (
        <>
          <ListCard>
            {collections.data.items.map((collection) => (
              <ListRowLink key={collection.id} to={paths.collection(collection.id)}>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{collection.name}</p>
                    {collection.description && (
                      <p className="truncate text-xs text-muted">{collection.description}</p>
                    )}
                  </div>
                  <CollectionBadges collection={collection} />
                </div>
              </ListRowLink>
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={collections.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
      {creating && <CollectionFormDialog onClose={() => setCreating(false)} />}
    </div>
  );
}
