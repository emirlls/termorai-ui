import type { WorkspaceRole } from '@/shared/domain/enums';

/** WorkspaceMembershipDto: one of the signed-in user's workspaces. */
export interface WorkspaceMembership {
  tenantId: string;
  workspaceName: string | null;
  role: WorkspaceRole;
  joinedAt: string;
}

/** WorkspaceMemberDto: a member as the workspace's admins see it. */
export interface WorkspaceMember {
  id: string;
  userId: string;
  userName: string | null;
  email: string | null;
  fullName: string | null;
  role: WorkspaceRole;
  joinedAt: string;
  isActive: boolean;
  departmentId: string | null;
}

export interface WorkspaceInvitation {
  id: string;
  tenantId: string;
  email: string;
  role: WorkspaceRole;
  expiresAt: string;
  isAccepted: boolean;
  isRevoked: boolean;
  /** The raw token, returned only when the invitation is created. */
  token: string | null;
  /** Whether the API mailed the invitation to `email`; only meaningful right after creating it. */
  emailSent: boolean;
}

export interface WorkspaceInvitationCreateInput {
  email: string;
  role: WorkspaceRole;
  validityHours?: number | null;
}

export interface WorkspaceSettings {
  maxUploadSizeInMegabytes: number;
  archivedRetentionDays: number;
  hardMaxUploadSizeInMegabytes: number;
  supportedExtensions: string[];
}

export interface WorkspaceSettingsUpdateInput {
  maxUploadSizeInMegabytes: number;
  archivedRetentionDays: number;
}

/** Whether a signed-in user without a workspace may open their own (platform setting, and no workspace yet). */
export interface WorkspaceOnboarding {
  canCreateWorkspace: boolean;
}
