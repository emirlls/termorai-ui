import { Users } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { WorkspaceRole } from '@/shared/domain/enums';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { Pagination } from '@/shared/ui/Pagination';
import { SearchField } from '@/shared/ui/SearchField';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { usePlatformUsers } from '../queries';
import type { PlatformUser } from '../types';

function UserRow({ user }: { user: PlatformUser }) {
  const { t } = useTranslation();
  const name = user.fullName || user.userName;
  return (
    <ListRow className="items-start">
      <Avatar name={name} />
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium">{name}</p>
            {!user.isActive && <Badge tone="danger">{t('platform.users.inactive')}</Badge>}
            {user.isLockedOut && <Badge tone="warning">{t('platform.users.lockedOut')}</Badge>}
            {!user.emailConfirmed && <Badge tone="outline">{t('platform.users.unconfirmed')}</Badge>}
          </div>
          <p className="truncate text-xs text-muted">
            {user.email ?? user.userName} ·{' '}
            {t('platform.users.since', { date: formatDate(user.creationTime) })}
          </p>
        </div>
        {user.workspaces.length === 0 ? (
          <p className="text-xs text-subtle">{t('platform.users.noWorkspace')}</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5" aria-label={t('platform.users.workspaces')}>
            {user.workspaces.map((workspace) => (
              <li key={workspace.workspaceId}>
                <Badge tone={workspace.isActive ? 'primary' : 'neutral'}>
                  {workspace.workspaceName || '–'} ·{' '}
                  {t(`enums.WorkspaceRole.${enumName(WorkspaceRole, workspace.role)}`)}
                  {!workspace.isActive && ` · ${t('platform.users.left')}`}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ListRow>
  );
}

/** Every account of the platform and the workspaces it belongs to; for the platform administrator. */
export default function PlatformUsersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('platform.users.title'));
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(filter.trim());
  const users = usePlatformUsers({ filter: search || undefined, ...pageRequest(page) });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Users />}
        title={t('platform.users.title')}
        description={t('platform.users.subtitle')}
      />
      <SearchField
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
        placeholder={t('platform.users.searchPlaceholder')}
        className="max-w-md"
      />
      {users.isPending ? (
        <Skeleton className="h-72" />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.data.items.length === 0 ? (
        <EmptyState icon={<Users />} title={t('platform.users.empty')} />
      ) : (
        <>
          <p className="text-sm text-muted">{t('platform.users.count', { count: users.data.totalCount })}</p>
          <ListCard>
            {users.data.items.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </ListCard>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={users.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
