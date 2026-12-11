import { TERMORAI, api } from '@/shared/api/http';
import type { WorkspaceMember } from '@/features/workspaces/types';
import type { Department, DepartmentSaveInput } from './types';

export const departmentApi = {
  list: (tenantId: string) => api.get<Department[]>(`${TERMORAI}/departments`, { tenantId }),
  create: (tenantId: string, input: DepartmentSaveInput) =>
    api.post<Department>(`${TERMORAI}/departments`, input, { tenantId }),
  update: (tenantId: string, id: string, input: DepartmentSaveInput) =>
    api.put<Department>(`${TERMORAI}/departments/${id}`, input, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete<void>(`${TERMORAI}/departments/${id}`, { tenantId }),
  setMember: (tenantId: string, membershipId: string, departmentId: string | null) =>
    api.put<WorkspaceMember>(
      `${TERMORAI}/workspace-members/${membershipId}/department`,
      { departmentId },
      { tenantId },
    ),
  setDocument: (tenantId: string, documentId: string, departmentId: string | null) =>
    api.put<void>(`${TERMORAI}/documents/${documentId}/department`, { departmentId }, { tenantId }),
};
