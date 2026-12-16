import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  PlatformAuditEntry,
  PlatformAuditFilter,
  PlatformSettings,
  PlatformUser,
  PlatformWorkspace,
  PlatformWorkspaceCreated,
  PlatformWorkspaceCreateInput,
} from './types';

const BASE = `${TERMORAI}/platform/workspaces`;

/** Host-side administration: no workspace header. */
export const platformApi = {
  list: (params: { filter?: string; skipCount?: number; maxResultCount?: number }) =>
    api.get<PagedResult<PlatformWorkspace>>(BASE, { params }),
  create: (input: PlatformWorkspaceCreateInput) => api.post<PlatformWorkspaceCreated>(BASE, input),
  getSettings: () => api.get<PlatformSettings>(`${TERMORAI}/platform/settings`),
  updateSettings: (input: PlatformSettings) =>
    api.put<PlatformSettings>(`${TERMORAI}/platform/settings`, input),
  users: (params: { filter?: string; skipCount?: number; maxResultCount?: number }) =>
    api.get<PagedResult<PlatformUser>>(`${TERMORAI}/platform/users`, { params }),
  audit: (params: PlatformAuditFilter) =>
    api.get<PagedResult<PlatformAuditEntry>>(`${TERMORAI}/platform/audit`, { params }),
};
