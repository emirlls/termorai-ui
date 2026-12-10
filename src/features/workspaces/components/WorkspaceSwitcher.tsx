import { Check, ChevronsUpDown, LayoutGrid } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/shared/config/paths';
import { WorkspaceRole } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from '@/shared/ui/Menu';
import { workspaceLabel } from '../model/limits';
import { useCurrentWorkspace } from '../queries';
import { useWorkspaceStore } from '../workspaceStore';
import { WorkspaceMark } from './WorkspaceMark';

/** Switches between the workspaces the user is an active member of. */
export function WorkspaceSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const select = useWorkspaceStore((s) => s.select);
  const { membership, memberships } = useCurrentWorkspace();

  if (!memberships.data?.length) return null;

  const choose = (tenantId: string | null) => {
    select(tenantId);
    onNavigate?.();
    navigate(paths.home);
  };

  return (
    <Menu>
      <MenuTrigger className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface-2 px-3 py-2 text-left transition outline-none hover:border-border-strong focus-visible:ring-4 focus-visible:ring-primary-soft">
        {membership ? (
          <WorkspaceMark
            tenantId={membership.tenantId}
            name={workspaceLabel(membership.tenantId, membership.workspaceName)}
          />
        ) : (
          <span className="grid size-8 place-items-center rounded-lg bg-surface text-primary [&_svg]:size-4">
            <LayoutGrid />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {membership
              ? workspaceLabel(membership.tenantId, membership.workspaceName)
              : t('workspaces.none')}
          </span>
          <span className="block truncate text-xs text-muted">
            {membership
              ? t(`enums.WorkspaceRole.${enumName(WorkspaceRole, membership.role)}`)
              : t('workspaces.pick')}
          </span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </MenuTrigger>
      <MenuContent align="start" className="w-64">
        <MenuLabel>{t('workspaces.title')}</MenuLabel>
        {memberships.data.map((item) => (
          <MenuItem
            key={item.tenantId}
            icon={
              <WorkspaceMark
                tenantId={item.tenantId}
                name={workspaceLabel(item.tenantId, item.workspaceName)}
                size="xs"
              />
            }
            onSelect={() => choose(item.tenantId)}
          >
            <span className="min-w-0 flex-1 truncate">
              {workspaceLabel(item.tenantId, item.workspaceName)}
              <span className="ml-1.5 text-xs text-muted">
                {t(`enums.WorkspaceRole.${enumName(WorkspaceRole, item.role)}`)}
              </span>
            </span>
            {membership?.tenantId === item.tenantId && <Check className="size-4 text-primary" />}
          </MenuItem>
        ))}
        {memberships.data.length > 1 && (
          <>
            <MenuSeparator />
            <MenuItem icon={<LayoutGrid />} onSelect={() => choose(null)}>
              {t('workspaces.all')}
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  );
}
