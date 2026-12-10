import type { WorkspaceInvitation } from '@/features/workspaces/types';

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
