import type { WorkspaceInvitation } from '@/features/workspaces/types';
import type { AuditAction, WorkspaceRole } from '@/shared/domain/enums';

export interface PlatformWorkspace {
  id: string;
  name: string;
  creationTime: string;
  activeMembers: number;
}

export interface PlatformWorkspaceCreateInput {
  name: string;
  adminEmail: string;
  validityHours?: number | null;
}

export interface PlatformWorkspaceCreated {
  workspace: PlatformWorkspace;
  /** The first admin's invitation; its token is returned only here. */
  adminInvitation: WorkspaceInvitation;
}

export interface PlatformUserWorkspace {
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  /** False once the member was deactivated in that workspace. */
  isActive: boolean;
}

export interface PlatformUser {
  id: string;
  userName: string;
  email: string | null;
  fullName: string | null;
  emailConfirmed: boolean;
  isActive: boolean;
  isLockedOut: boolean;
  creationTime: string;
  workspaces: PlatformUserWorkspace[];
}

export interface PlatformAuditEntry {
  id: string;
  workspaceId: string | null;
  workspaceName: string | null;
  actorUserId: string;
  actorUserName: string | null;
  actorEmail: string | null;
  action: AuditAction;
  documentId: string | null;
  targetId: string | null;
  details: string | null;
  occurredAt: string;
}

export interface PlatformAuditFilter {
  workspaceId?: string;
  action?: AuditAction;
  from?: string | null;
  to?: string | null;
  skipCount?: number;
  maxResultCount?: number;
}

export interface PlatformSettings {
  /** A signed-in user without a workspace may open their own company workspace without an invitation. */
  selfServiceWorkspaces: boolean;
}
