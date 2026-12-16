import { TERMORAI, api } from '@/shared/api/http';
import type { WorkspaceRole } from '@/shared/domain/enums';
import type {
  WorkspaceInvitation,
  WorkspaceInvitationCreateInput,
  WorkspaceMember,
  WorkspaceMembership,
  WorkspaceOnboarding,
  WorkspaceSettings,
  WorkspaceSettingsUpdateInput,
} from './types';

export const workspaceApi = {
  /** Active memberships in every workspace; host context. */
  getMine: () => api.get<WorkspaceMembership[]>(`${TERMORAI}/workspaces/mine`),

  getMembers: (tenantId: string, includeInactive = false) =>
    api.get<WorkspaceMember[]>(`${TERMORAI}/workspace-members`, { tenantId, params: { includeInactive } }),

  changeRole: (tenantId: string, id: string, role: WorkspaceRole) =>
    api.put<WorkspaceMember>(`${TERMORAI}/workspace-members/${id}/role`, { role }, { tenantId }),

  deactivate: (tenantId: string, id: string) =>
    api.delete(`${TERMORAI}/workspace-members/${id}`, { tenantId }),

  getPendingInvitations: (tenantId: string) =>
    api.get<WorkspaceInvitation[]>(`${TERMORAI}/workspace-invitations`, { tenantId }),

  invite: (tenantId: string, input: WorkspaceInvitationCreateInput) =>
    api.post<WorkspaceInvitation>(`${TERMORAI}/workspace-invitations`, input, { tenantId }),

  revokeInvitation: (tenantId: string, id: string) =>
    api.delete(`${TERMORAI}/workspace-invitations/${id}`, { tenantId }),

  /** The invitation's token identifies the workspace; the user's confirmed email must match the invitation. */
  accept: (token: string) =>
    api.post<WorkspaceMembership>(`${TERMORAI}/workspace-invitations/accept`, { token }),

  /** Host context: whether the user may open their own workspace without an invitation. */
  getOnboarding: () => api.get<WorkspaceOnboarding>(`${TERMORAI}/workspaces/onboarding`),

  /** Opens the user's company workspace; they become its administrator. */
  createOwn: (name: string) => api.post<WorkspaceMembership>(`${TERMORAI}/workspaces/onboarding`, { name }),

  getSettings: (tenantId: string) =>
    api.get<WorkspaceSettings>(`${TERMORAI}/workspace-settings`, { tenantId }),

  updateSettings: (tenantId: string, input: WorkspaceSettingsUpdateInput) =>
    api.put<WorkspaceSettings>(`${TERMORAI}/workspace-settings`, input, { tenantId }),
};
