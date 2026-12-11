/**
 * Permission names defined by the API (Termorai.Domain.Shared/Permissions). The granted set comes from
 * /api/abp/application-configuration (auth.grantedPolicies): with no workspace selected only the member and
 * platform permissions, inside a workspace (`__tenant`) the permissions of the user's role there. The API enforces
 * them on every endpoint; the UI only uses them to hide what the user cannot do.
 */
const name = <const G extends string, const T extends string>(group: G, type: T) =>
  `Termorai.${group}.${type}` as const;

export const WorkspacePermissions = {
  Default: name('Workspaces', 'Default'),
  Invite: name('Workspaces', 'Invite'),
  Manage: name('Workspaces', 'Manage'),
} as const;

export const CollectionPermissions = {
  Default: name('Collections', 'Default'),
  ViewAll: name('Collections', 'ViewAll'),
  Manage: name('Collections', 'Manage'),
  ManageAccess: name('Collections', 'ManageAccess'),
} as const;

export const DocumentPermissions = {
  Default: name('Documents', 'Default'),
  Download: name('Documents', 'Download'),
  Upload: name('Documents', 'Upload'),
  Archive: name('Documents', 'Archive'),
  Retry: name('Documents', 'Retry'),
} as const;

export const ExtractionPermissions = {
  Default: name('Extraction', 'Default'),
  Review: name('Extraction', 'Review'),
} as const;

export const RiskPermissions = {
  Default: name('Risks', 'Default'),
  Review: name('Risks', 'Review'),
  ManageRules: name('Risks', 'ManageRules'),
} as const;

export const ObligationPermissions = {
  Default: name('Obligations', 'Default'),
  Complete: name('Obligations', 'Complete'),
  Assign: name('Obligations', 'Assign'),
  Review: name('Obligations', 'Review'),
  Manage: name('Obligations', 'Manage'),
} as const;

export const AssistantPermissions = {
  Default: name('Assistant', 'Default'),
} as const;

export const ReviewPermissions = {
  Default: name('Reviews', 'Default'),
  Manage: name('Reviews', 'Manage'),
  Decide: name('Reviews', 'Decide'),
} as const;

export const AuditPermissions = {
  Default: name('Audit', 'Default'),
} as const;

export const AdministrationPermissions = {
  Default: name('Administration', 'Default'),
} as const;

/** Platform administration; granted on the host side only (the seeded admin). */
export const PlatformPermissions = {
  Default: name('Platform', 'Default'),
  Manage: name('Platform', 'Manage'),
} as const;

type ValuesOf<T> = T[keyof T];

export type PermissionName =
  | ValuesOf<typeof WorkspacePermissions>
  | ValuesOf<typeof CollectionPermissions>
  | ValuesOf<typeof DocumentPermissions>
  | ValuesOf<typeof ExtractionPermissions>
  | ValuesOf<typeof RiskPermissions>
  | ValuesOf<typeof ObligationPermissions>
  | ValuesOf<typeof AssistantPermissions>
  | ValuesOf<typeof ReviewPermissions>
  | ValuesOf<typeof AuditPermissions>
  | ValuesOf<typeof AdministrationPermissions>
  | ValuesOf<typeof PlatformPermissions>;
