import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import {
  useApplicationConfiguration,
  useWorkspaceConfiguration,
  useWorkspacePermissions,
  useIsAuthenticated,
  usePermissions,
} from '@/features/auth/queries';
import { useCurrentWorkspace } from '@/features/workspaces/queries';
import { tokenManager } from '@/shared/auth/tokenManager';
import { loginWithReturn, paths, safeReturnUrl } from '@/shared/config/paths';
import type { PermissionName } from '@/shared/domain/permissions';
import { FullScreenLoader, PageLoader } from '@/shared/ui/Spinner';
import { ErrorState } from '@/shared/ui/States';
import { ForbiddenPage } from '../pages/StatusPages';

/** Signed-in area: redirects to login (keeping the target) and waits for the user's permissions. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const authenticated = useIsAuthenticated();
  const location = useLocation();
  const configuration = useApplicationConfiguration();
  const tokenRejected = configuration.data && !configuration.data.currentUser.isAuthenticated;

  useEffect(() => {
    if (authenticated && tokenRejected) tokenManager.expireSession();
  }, [authenticated, tokenRejected]);

  if (!authenticated) {
    // Guests opening the home page meet the introduction; deep links ask for a sign-in and come back.
    const target =
      location.pathname === paths.home ? paths.welcome : loginWithReturn(location.pathname + location.search);
    return <Navigate to={target} replace />;
  }
  if (configuration.isPending || tokenRejected) return <FullScreenLoader />;
  if (configuration.isError) {
    return (
      <div className="mx-auto max-w-lg p-6 pt-24">
        <ErrorState error={configuration.error} onRetry={() => configuration.refetch()} />
      </div>
    );
  }

  return children ?? <Outlet />;
}

/** Login/register: signed-in users go straight to where they were heading. */
export function GuestOnly() {
  const authenticated = useIsAuthenticated();
  const [params] = useSearchParams();
  if (authenticated) return <Navigate to={safeReturnUrl(params.get('returnUrl'))} replace />;
  return <Outlet />;
}

/** Mirrors the API's [Authorize(permission)] for host features (platform): 403 instead of a page that would only fail. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: PermissionName | PermissionName[];
  children?: ReactNode;
}) {
  const { hasAll } = usePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  if (!hasAll(...required)) return <ForbiddenPage />;
  return children ?? <Outlet />;
}

/**
 * Workspace area: needs a selected workspace the user is an active member of, and that workspace's permissions
 * loaded. Without one the user goes home to pick a workspace (or to wait for an invitation).
 */
export function RequireWorkspace({ children }: { children?: ReactNode }) {
  const { tenantId, memberships } = useCurrentWorkspace();
  const configuration = useWorkspaceConfiguration();

  if (memberships.isPending) return <PageLoader />;
  if (!tenantId) return <Navigate to={paths.home} replace />;
  if (configuration.isPending) return <PageLoader />;
  if (configuration.isError)
    return <ErrorState error={configuration.error} onRetry={() => configuration.refetch()} />;
  return children ?? <Outlet />;
}

/** Mirrors the API's [Authorize(permission)] inside the selected workspace. The API still checks every request. */
export function RequireWorkspacePermission({
  permission,
  children,
}: {
  permission: PermissionName | PermissionName[];
  children?: ReactNode;
}) {
  const { hasAll } = useWorkspacePermissions();
  const required = Array.isArray(permission) ? permission : [permission];
  if (!hasAll(...required)) return <ForbiddenPage />;
  return children ?? <Outlet />;
}
