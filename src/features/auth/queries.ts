import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useWorkspaceStore } from '@/features/workspaces/workspaceStore';
import { onTokenRenewed, selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import type { PermissionName } from '@/shared/domain/permissions';
import { accountApi } from './api';
import type {
  ApplicationConfiguration,
  ChangePasswordInput,
  ConfirmEmailInput,
  PasswordResetToken,
  RegisterInput,
  ResetPasswordInput,
  SendEmailConfirmationInput,
  SendPasswordResetCodeInput,
  UpdateProfileInput,
} from './types';

export const authKeys = {
  applicationConfiguration: (scope: 'user' | 'anonymous', tenantId: string | null = null) =>
    ['application-configuration', scope, tenantId ?? 'host'] as const,
  profile: () => ['account', 'profile'] as const,
  passwordResetToken: (token: PasswordResetToken) =>
    ['account', 'password-reset-token', token.userId, token.resetToken] as const,
};

export const useIsAuthenticated = () => useSessionStore(selectIsAuthenticated);

export const applicationConfigurationQuery = (authenticated: boolean, tenantId: string | null = null) => ({
  queryKey: authKeys.applicationConfiguration(authenticated ? 'user' : 'anonymous', tenantId),
  queryFn: () => accountApi.getApplicationConfiguration(tenantId),
  staleTime: 5 * 60_000,
});

/** The host configuration: who is signed in and the permissions outside a workspace (platform admin). */
export const useApplicationConfiguration = () => {
  const authenticated = useIsAuthenticated();
  return useQuery(applicationConfigurationQuery(authenticated));
};

/** The configuration inside the selected workspace (its role permissions); idle without a workspace. */
export const useWorkspaceConfiguration = () => {
  const authenticated = useIsAuthenticated();
  const tenantId = useWorkspaceStore((s) => s.tenantId);
  return useQuery({
    ...applicationConfigurationQuery(authenticated, tenantId),
    enabled: authenticated && !!tenantId,
  });
};

export const useCurrentUser = () => {
  const { data } = useApplicationConfiguration();
  return data?.currentUser.isAuthenticated ? data.currentUser : null;
};

/** "Name Surname", or the user name when neither is set. */
export const useCurrentUserName = () => {
  const user = useCurrentUser();
  return [user?.name, user?.surName].filter(Boolean).join(' ') || user?.userName || '';
};

const permissionChecks = (granted: Record<string, boolean> | undefined) => {
  const has = (permission: PermissionName) => !!granted?.[permission];
  return {
    granted: granted ?? {},
    has,
    hasAll: (...permissions: PermissionName[]) => permissions.every(has),
    hasAny: (...permissions: PermissionName[]) => permissions.some(has),
  };
};

export type PermissionChecks = ReturnType<typeof permissionChecks>;

/** Host permission checks against auth.grantedPolicies (platform administration). */
export const usePermissions = (): PermissionChecks => {
  const { data } = useApplicationConfiguration();
  const granted = data?.auth.grantedPolicies;
  return useMemo(() => permissionChecks(granted), [granted]);
};

/** Permission checks inside the selected workspace. */
export const useWorkspacePermissions = (): PermissionChecks => {
  const { data } = useWorkspaceConfiguration();
  const granted = data?.auth.grantedPolicies;
  return useMemo(() => permissionChecks(granted), [granted]);
};

const displayName = (configuration: ApplicationConfiguration) =>
  configuration.currentUser.name || configuration.currentUser.userName || '';

/**
 * Signs in, then loads the user's permissions before protected pages render. The guest guard redirects as soon
 * as the session exists, so feedback lives here (hook-level callbacks survive the page unmounting).
 */
export const useLogin = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async ({ userName, password }: { userName: string; password: string }) => {
      await tokenManager.signIn(userName, password);
      queryClient.removeQueries();
      return queryClient.fetchQuery(applicationConfigurationQuery(true));
    },
    onSuccess: (configuration) => toast.success(t('auth.welcome', { name: displayName(configuration) })),
    meta: { silentError: true },
  });
};

/**
 * Creates the account and signs straight in (the API does not require a confirmed address to sign in), then asks
 * for the confirmation mail, which leads back to `returnUrl`. A refused mail does not fail the sign-up: the
 * reminder in the app can ask again.
 */
export const useRegister = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: async ({ returnUrl, ...input }: RegisterInput & { returnUrl?: string }) => {
      await accountApi.register(input);
      await accountApi
        .sendEmailConfirmation({ userNameOrEmail: input.emailAddress, returnUrl })
        .catch(() => undefined);
      await tokenManager.signIn(input.userName, input.password);
      queryClient.removeQueries();
      return queryClient.fetchQuery(applicationConfigurationQuery(true));
    },
    onSuccess: () => toast.success(t('auth.registered')),
    meta: { silentError: true },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  const clearWorkspace = useWorkspaceStore((s) => s.clear);
  return useCallback(async () => {
    await tokenManager.signOut();
    clearWorkspace();
    queryClient.clear();
  }, [queryClient, clearWorkspace]);
};

export const useProfile = () => useQuery({ queryKey: authKeys.profile(), queryFn: accountApi.getProfile });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => accountApi.updateProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData(authKeys.profile(), profile);
      void queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
    },
    meta: { successMessage: t('account.updated') },
  });
};

export const useChangePassword = () => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => accountApi.changePassword(input),
    meta: { successMessage: t('account.passwordChanged') },
  });
};

export const useSendPasswordResetCode = () =>
  useMutation({
    mutationFn: (input: SendPasswordResetCodeInput) => accountApi.sendPasswordResetCode(input),
    meta: { silentError: true },
  });

/** Checks the emailed link once per visit; a used or expired token answers false. */
export const usePasswordResetTokenCheck = (token: PasswordResetToken | null) =>
  useQuery({
    queryKey: authKeys.passwordResetToken(token ?? { userId: '', resetToken: '' }),
    queryFn: () => accountApi.verifyPasswordResetToken(token!),
    enabled: !!token,
    staleTime: Infinity,
    gcTime: 0,
  });

export const useResetPassword = () => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => accountApi.resetPassword(input),
    meta: { successMessage: t('auth.passwordResetDone'), silentError: true },
  });
};

/** The answer never tells whether the account exists or still needs confirming, so the toast stays neutral. */
export const useSendEmailConfirmation = () => {
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: SendEmailConfirmationInput) => accountApi.sendEmailConfirmation(input),
    meta: { successMessage: t('auth.confirmationSent') },
  });
};

/**
 * The server reads the confirmed claim from the user, so the configuration is read again. A signed-in session also
 * renews its token: the token issued at sign-in still says unconfirmed, and the renewal tells the other tabs (the
 * mailed link usually opens a new one) to read their configuration again too.
 */
export const useConfirmEmail = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ConfirmEmailInput) => accountApi.confirmEmail(input),
    onSuccess: async () => {
      if (tokenManager.hasRefreshToken()) await tokenManager.refresh().catch(() => undefined);
      await queryClient.invalidateQueries({ queryKey: ['application-configuration'] });
    },
    meta: { silentError: true },
  });
};

/**
 * Reads the configuration again whenever the access token is renewed, in this tab or another: the current user in
 * it comes from the token's claims, e.g. a confirmation made in the tab the mailed link opened.
 */
export const useConfigurationFollowsToken = () => {
  const queryClient = useQueryClient();
  useEffect(
    () =>
      onTokenRenewed(() => void queryClient.invalidateQueries({ queryKey: ['application-configuration'] })),
    [queryClient],
  );
};
