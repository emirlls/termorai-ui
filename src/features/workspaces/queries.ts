import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useIsAuthenticated } from '@/features/auth/queries';
import type { WorkspaceRole } from '@/shared/domain/enums';
import { workspaceApi } from './api';
import { useWorkspaceStore } from './workspaceStore';
import type { WorkspaceInvitationCreateInput, WorkspaceSettingsUpdateInput } from './types';

export const workspaceKeys = {
  memberships: () => ['workspaces', 'mine'] as const,
  onboarding: () => ['workspaces', 'onboarding'] as const,
  /** Everything read inside one workspace; dropped as a whole when the user switches. */
  scope: (tenantId: string) => ['workspace', tenantId] as const,
  members: (tenantId: string, includeInactive: boolean) =>
    ['workspace', tenantId, 'members', includeInactive] as const,
  invitations: (tenantId: string) => ['workspace', tenantId, 'invitations'] as const,
  settings: (tenantId: string) => ['workspace', tenantId, 'settings'] as const,
};

export const useMyMemberships = () => {
  const authenticated = useIsAuthenticated();
  return useQuery({
    queryKey: workspaceKeys.memberships(),
    queryFn: workspaceApi.getMine,
    enabled: authenticated,
  });
};

/**
 * The selected workspace, kept only while the user is still a member: a revoked membership drops the selection
 * instead of leaving pages that would only answer 403. A user with exactly one workspace gets it selected.
 */
export const useCurrentWorkspace = () => {
  const tenantId = useWorkspaceStore((s) => s.tenantId);
  const select = useWorkspaceStore((s) => s.select);
  const memberships = useMyMemberships();
  const membership = memberships.data?.find((m) => m.tenantId === tenantId) ?? null;

  useEffect(() => {
    if (!memberships.data) return;
    if (tenantId && !membership) select(null);
    else if (!tenantId && memberships.data.length === 1) select(memberships.data[0]!.tenantId);
  }, [tenantId, memberships.data, membership, select]);

  return { tenantId: membership ? tenantId : null, membership, memberships };
};

/** The selected workspace's id for workspace requests; the workspace guard renders its pages only with one. */
export const useTenantId = () => {
  const tenantId = useWorkspaceStore((s) => s.tenantId);
  if (!tenantId) throw new Error('Workspace pages need a selected workspace (RequireWorkspace).');
  return tenantId;
};

export const useWorkspaceMembers = (includeInactive = false) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: workspaceKeys.members(tenantId, includeInactive),
    queryFn: () => workspaceApi.getMembers(tenantId, includeInactive),
  });
};

export const useChangeMemberRole = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: WorkspaceRole }) =>
      workspaceApi.changeRole(tenantId, id, role),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...workspaceKeys.scope(tenantId), 'members'] }),
    meta: { successMessage: t('members.roleChanged') },
  });
};

export const useDeactivateMember = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => workspaceApi.deactivate(tenantId, id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...workspaceKeys.scope(tenantId), 'members'] }),
    meta: { successMessage: t('members.deactivated') },
  });
};

export const usePendingInvitations = (enabled: boolean) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: workspaceKeys.invitations(tenantId),
    queryFn: () => workspaceApi.getPendingInvitations(tenantId),
    enabled,
  });
};

export const useInviteMember = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: WorkspaceInvitationCreateInput) => workspaceApi.invite(tenantId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.invitations(tenantId) }),
    meta: { successMessage: t('members.invited') },
  });
};

export const useRevokeInvitation = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => workspaceApi.revokeInvitation(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workspaceKeys.invitations(tenantId) }),
    meta: { successMessage: t('members.revokedMessage') },
  });
};

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  const select = useWorkspaceStore((s) => s.select);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (token: string) => workspaceApi.accept(token),
    onSuccess: async (membership) => {
      await queryClient.invalidateQueries({ queryKey: workspaceKeys.memberships() });
      select(membership.tenantId);
    },
    meta: { successMessage: t('join.joined') },
  });
};

export const useWorkspaceOnboarding = () =>
  useQuery({ queryKey: workspaceKeys.onboarding(), queryFn: workspaceApi.getOnboarding });

/** Opens the user's own company workspace and switches to it, like accepting an invitation does. */
export const useCreateOwnWorkspace = () => {
  const queryClient = useQueryClient();
  const select = useWorkspaceStore((s) => s.select);
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (name: string) => workspaceApi.createOwn(name),
    onSuccess: async (membership) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: workspaceKeys.memberships() }),
        queryClient.invalidateQueries({ queryKey: workspaceKeys.onboarding() }),
      ]);
      select(membership.tenantId);
    },
    meta: { successMessage: t('onboarding.created') },
  });
};

export const useWorkspaceSettings = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: workspaceKeys.settings(tenantId),
    queryFn: () => workspaceApi.getSettings(tenantId),
  });
};

export const useUpdateWorkspaceSettings = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: WorkspaceSettingsUpdateInput) => workspaceApi.updateSettings(tenantId, input),
    onSuccess: (settings) => queryClient.setQueryData(workspaceKeys.settings(tenantId), settings),
    meta: { successMessage: t('settings.saved') },
  });
};

/** Display names of the workspace's members (active or not) by user id, for records that only carry an id. */
export const useMemberNames = () => {
  const { data } = useWorkspaceMembers(true);
  return (userId: string | null | undefined) => {
    if (!userId) return null;
    const member = data?.find((m) => m.userId === userId);
    return member ? member.fullName || member.userName || member.email : null;
  };
};
