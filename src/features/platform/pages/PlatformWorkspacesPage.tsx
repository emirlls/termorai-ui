import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchField } from '@/shared/ui/SearchField';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { CreateWorkspaceCard } from '../components/CreateWorkspaceCard';
import { PlatformSettingsCard } from '../components/PlatformSettingsCard';
import { usePlatformWorkspaces } from '../queries';

/** The platform admin's view of every workspace; contract data stays inside each workspace. */
export default function PlatformWorkspacesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('platform.title'));
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filter.trim());
  const workspaces = usePlatformWorkspaces({ filter: search || undefined, ...pageRequest(page) });

  return (
    <div className="space-y-6">
      <PageHeader icon={<Building2 />} title={t('platform.title')} description={t('platform.subtitle')} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <SearchField
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
            placeholder={t('platform.searchPlaceholder')}
          />
          {workspaces.isPending ? (
            <Skeleton className="h-72" />
          ) : workspaces.isError ? (
            <ErrorState error={workspaces.error} onRetry={() => workspaces.refetch()} />
          ) : workspaces.data.items.length === 0 ? (
            <EmptyState icon={<Building2 />} title={t('platform.empty')} />
          ) : (
            <>
              <ListCard>
                {workspaces.data.items.map((workspace) => (
                  <ListRow key={workspace.id}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{workspace.name}</p>
                      <p className="text-xs text-muted">
                        {t('platform.since', { date: formatDate(workspace.creationTime) })} ·{' '}
                        {t('platform.members', { count: workspace.activeMembers })}
                      </p>
                    </div>
                  </ListRow>
                ))}
              </ListCard>
              <Pagination
                page={page}
                pageSize={DEFAULT_PAGE_SIZE}
                totalCount={workspaces.data.totalCount}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
        <div className="space-y-6">
          <PlatformSettingsCard />
          <Can permission={PlatformPermissions.Manage} scope="host">
            <CreateWorkspaceCard />
          </Can>
        </div>
      </div>
    </div>
  );
}
