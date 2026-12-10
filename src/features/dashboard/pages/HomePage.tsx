import { useTranslation } from 'react-i18next';
import { RequireWorkspace, RequireWorkspacePermission } from '@/app/router/guards';
import { useCurrentWorkspace } from '@/features/workspaces/queries';
import { WorkspacePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { WorkspaceDashboard } from '../components/WorkspaceDashboard';
import { WorkspacePicker } from '../components/WorkspacePicker';

/** The selected workspace's overview, or the workspace picker while none is selected. */
export default function HomePage() {
  const { t } = useTranslation();
  const { tenantId } = useCurrentWorkspace();
  useDocumentTitle(t(tenantId ? 'dashboard.title' : 'workspaces.title'));

  if (!tenantId) return <WorkspacePicker />;
  return (
    <RequireWorkspace>
      <RequireWorkspacePermission permission={WorkspacePermissions.Default}>
        <WorkspaceDashboard />
      </RequireWorkspacePermission>
    </RequireWorkspace>
  );
}
