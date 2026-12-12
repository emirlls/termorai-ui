import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import {
  AdministrationPermissions,
  AssistantPermissions,
  AuditPermissions,
  CollectionPermissions,
  DocumentPermissions,
  ObligationPermissions,
  PlatformPermissions,
  ReviewPermissions,
  RiskPermissions,
  WorkspacePermissions,
} from '@/shared/domain/permissions';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { RootLayout } from '../layouts/RootLayout';
import { NotFoundPage, RouteErrorPage } from '../pages/StatusPages';
import {
  GuestOnly,
  RequireAuth,
  RequirePermission,
  RequireWorkspace,
  RequireWorkspacePermission,
} from './guards';

/** Code-split page: each route downloads its own chunk on first visit. */
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Page = lazy(load);
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
};

/** A workspace page behind the permission its API requires (the API checks it again on every request). */
const guarded = (
  permission: Parameters<typeof RequireWorkspacePermission>[0]['permission'],
  load: () => Promise<{ default: ComponentType }>,
) => <RequireWorkspacePermission permission={permission}>{page(load)}</RequireWorkspacePermission>;

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      // Public introduction, signed in or not; guests land here from "/".
      { path: '/welcome', element: page(() => import('@/features/welcome/pages/WelcomePage')) },
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: page(() => import('@/features/auth/pages/LoginPage')) },
              { path: '/register', element: page(() => import('@/features/auth/pages/RegisterPage')) },
              {
                path: '/forgot-password',
                element: page(() => import('@/features/auth/pages/ForgotPasswordPage')),
              },
              {
                path: '/reset-password',
                element: page(() => import('@/features/auth/pages/ResetPasswordPage')),
              },
            ],
          },
        ],
      },
      {
        // Opened from the emailed link, signed in or not.
        element: <AuthLayout />,
        children: [
          { path: '/confirm-email', element: page(() => import('@/features/auth/pages/ConfirmEmailPage')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              // The workspace's overview, or the workspace picker while none is selected.
              { index: true, element: page(() => import('@/features/dashboard/pages/HomePage')) },
              { path: '/account', element: page(() => import('@/features/account/pages/AccountPage')) },
              // Opened from an invitation link; works without a workspace (the token names it).
              {
                path: '/join',
                element: page(() => import('@/features/workspaces/pages/AcceptInvitationPage')),
              },
              // Platform administration: host side, whatever workspace is selected.
              {
                path: '/platform',
                element: (
                  <RequirePermission permission={PlatformPermissions.Default}>
                    {page(() => import('@/features/platform/pages/PlatformWorkspacesPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/platform/users',
                element: (
                  <RequirePermission permission={PlatformPermissions.Default}>
                    {page(() => import('@/features/platform/pages/PlatformUsersPage'))}
                  </RequirePermission>
                ),
              },
              {
                path: '/platform/audit',
                element: (
                  <RequirePermission permission={PlatformPermissions.Default}>
                    {page(() => import('@/features/platform/pages/PlatformAuditPage'))}
                  </RequirePermission>
                ),
              },
              {
                element: <RequireWorkspace />,
                children: [
                  {
                    path: '/documents',
                    element: guarded(
                      DocumentPermissions.Default,
                      () => import('@/features/documents/pages/DocumentsPage'),
                    ),
                  },
                  {
                    path: '/documents/:documentId',
                    element: guarded(
                      DocumentPermissions.Default,
                      () => import('@/features/documents/pages/DocumentDetailPage'),
                    ),
                  },
                  {
                    path: '/collections',
                    element: guarded(
                      CollectionPermissions.Default,
                      () => import('@/features/collections/pages/CollectionsPage'),
                    ),
                  },
                  {
                    path: '/collections/:collectionId',
                    element: guarded(
                      CollectionPermissions.Default,
                      () => import('@/features/collections/pages/CollectionDetailPage'),
                    ),
                  },
                  {
                    path: '/search',
                    element: guarded(
                      DocumentPermissions.Default,
                      () => import('@/features/search/pages/SearchPage'),
                    ),
                  },
                  {
                    path: '/assistant',
                    element: guarded(
                      AssistantPermissions.Default,
                      () => import('@/features/assistant/pages/AssistantPage'),
                    ),
                  },
                  {
                    path: '/assistant/:conversationId',
                    element: guarded(
                      AssistantPermissions.Default,
                      () => import('@/features/assistant/pages/AssistantPage'),
                    ),
                  },
                  {
                    path: '/obligations',
                    element: guarded(
                      ObligationPermissions.Default,
                      () => import('@/features/obligations/pages/ObligationsPage'),
                    ),
                  },
                  {
                    path: '/obligations/suggestions',
                    element: guarded(
                      ObligationPermissions.Review,
                      () => import('@/features/obligations/pages/SuggestionsPage'),
                    ),
                  },
                  {
                    path: '/findings',
                    element: guarded(
                      RiskPermissions.Default,
                      () => import('@/features/risks/pages/FindingsPage'),
                    ),
                  },
                  {
                    path: '/rules',
                    element: guarded(
                      RiskPermissions.Default,
                      () => import('@/features/risks/pages/RulesPage'),
                    ),
                  },
                  {
                    path: '/reviews',
                    element: guarded(
                      ReviewPermissions.Default,
                      () => import('@/features/reviews/pages/ReviewsPage'),
                    ),
                  },
                  {
                    path: '/reviews/:taskId',
                    element: guarded(
                      ReviewPermissions.Default,
                      () => import('@/features/reviews/pages/ReviewDetailPage'),
                    ),
                  },
                  {
                    path: '/members',
                    element: guarded(
                      WorkspacePermissions.Default,
                      () => import('@/features/workspaces/pages/MembersPage'),
                    ),
                  },
                  {
                    path: '/settings',
                    element: guarded(
                      WorkspacePermissions.Default,
                      () => import('@/features/workspaces/pages/SettingsPage'),
                    ),
                  },
                  {
                    path: '/audit',
                    element: guarded(
                      AuditPermissions.Default,
                      () => import('@/features/audit/pages/AuditPage'),
                    ),
                  },
                  {
                    path: '/administration',
                    element: guarded(
                      AdministrationPermissions.Default,
                      () => import('@/features/administration/pages/AdministrationPage'),
                    ),
                  },
                ],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
