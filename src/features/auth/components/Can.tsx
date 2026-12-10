import type { ReactNode } from 'react';
import type { PermissionName } from '@/shared/domain/permissions';
import { usePermissions, useWorkspacePermissions } from '../queries';

interface CanProps {
  permission: PermissionName | PermissionName[];
  /** Workspace permissions are read inside the selected workspace; host ones (platform) outside it. */
  scope?: 'workspace' | 'host';
  when?: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}

/** Renders children only when the user holds every listed permission (and `when` holds). */
export function Can({ permission, scope = 'workspace', when = true, children, fallback = null }: CanProps) {
  const host = usePermissions();
  const workspace = useWorkspacePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  const granted = (scope === 'host' ? host : workspace).hasAll(...required);
  return <>{when && granted ? children : fallback}</>;
}
