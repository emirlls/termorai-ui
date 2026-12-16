import { Building2, MailOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CreateOwnWorkspaceCard } from '@/features/workspaces/components/CreateOwnWorkspaceCard';
import { WorkspaceMark } from '@/features/workspaces/components/WorkspaceMark';
import { workspaceLabel } from '@/features/workspaces/model/limits';
import { useCurrentWorkspace, useWorkspaceOnboarding } from '@/features/workspaces/queries';
import { useWorkspaceStore } from '@/features/workspaces/workspaceStore';
import { paths } from '@/shared/config/paths';
import { WorkspaceRole } from '@/shared/domain/enums';
import { formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';

/** No workspace yet: open one for the company when the platform allows it, otherwise wait for an invitation. */
function NoWorkspace() {
  const { t } = useTranslation();
  const onboarding = useWorkspaceOnboarding();

  if (onboarding.isPending) return <Skeleton className="h-64" />;
  if (onboarding.data?.canCreateWorkspace) return <CreateOwnWorkspaceCard />;
  return (
    <EmptyState
      icon={<MailOpen />}
      title={t('workspaces.noneTitle')}
      description={t('workspaces.noneText')}
      action={<ButtonLink to={paths.acceptInvitation}>{t('workspaces.haveInvitation')}</ButtonLink>}
    />
  );
}

/** The user's workspaces to choose from, or how to get into one when there is none yet. */
export function WorkspacePicker() {
  const { t } = useTranslation();
  const { memberships } = useCurrentWorkspace();
  const select = useWorkspaceStore((s) => s.select);

  if (memberships.isPending) return <Skeleton className="h-64" />;
  if (memberships.isError)
    return <ErrorState error={memberships.error} onRetry={() => memberships.refetch()} />;

  if (memberships.data.length === 0) return <NoWorkspace />;

  return (
    <div className="space-y-6">
      <PageHeader icon={<Building2 />} title={t('workspaces.title')} description={t('workspaces.subtitle')} />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {memberships.data.map((membership) => {
          const name = workspaceLabel(membership.tenantId, membership.workspaceName);
          return (
            <li key={membership.tenantId}>
              <button
                type="button"
                onClick={() => select(membership.tenantId)}
                className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-left shadow-card transition hover:border-primary/40 focus-visible:ring-4 focus-visible:ring-primary-soft focus-visible:outline-none"
              >
                <WorkspaceMark tenantId={membership.tenantId} name={name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{name}</span>
                  <span className="block text-xs text-muted">
                    {t(`enums.WorkspaceRole.${enumName(WorkspaceRole, membership.role)}`)} ·{' '}
                    {t('workspaces.joined', { date: formatDate(membership.joinedAt) })}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
