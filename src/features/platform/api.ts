import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { PlatformWorkspace, PlatformWorkspaceCreated, PlatformWorkspaceCreateInput } from './types';

const BASE = `${TERMORAI}/platform/workspaces`;

/** Host-side administration: no workspace header. */
export const platformApi = {
  list: (params: { filter?: string; skipCount?: number; maxResultCount?: number }) =>
    api.get<PagedResult<PlatformWorkspace>>(BASE, { params }),
  create: (input: PlatformWorkspaceCreateInput) => api.post<PlatformWorkspaceCreated>(BASE, input),
};
