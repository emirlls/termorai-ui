/** WorkspaceInvitationConstants in Domain.Shared. */
export const INVITATION_VALIDITY = { min: 1, max: 24 * 14, default: 72 } as const;
export const EMAIL_MAX = 256;
/** WorkspaceConstants.NameMaxLength in Domain.Shared. */
export const WORKSPACE_NAME_MAX = 64;
/** Invitation tokens are base64url without padding (WorkspaceInvitationAcceptDtoValidator). */
export const INVITATION_TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

/** WorkspaceSettingsConstants in Domain.Shared. */
export const UPLOAD_SIZE_MB = { min: 1, max: 25 } as const;
export const RETENTION_DAYS = { min: 30, max: 3_650 } as const;

/** The label of a workspace: its name, or a short form of its id while the name is unknown. */
export const workspaceLabel = (tenantId: string, name: string | null | undefined) =>
  name?.trim() || `#${tenantId.slice(0, 8)}`;
