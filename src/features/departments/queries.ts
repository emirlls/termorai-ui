import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId, workspaceKeys } from '@/features/workspaces/queries';
import { departmentApi } from './api';
import type { DepartmentSaveInput } from './types';

export const departmentKeys = {
  list: (tenantId: string) => ['workspace', tenantId, 'departments'] as const,
};

export const useDepartments = () => {
  const tenantId = useTenantId();
  return useQuery({ queryKey: departmentKeys.list(tenantId), queryFn: () => departmentApi.list(tenantId) });
};

/** Department name by id, for labels; null while loading or for an unknown id. */
export const useDepartmentName = () => {
  const departments = useDepartments();
  return (id: string | null | undefined) =>
    (id && departments.data?.find((department) => department.id === id)?.name) || null;
};

/** Department changes move members, contracts and obligations between departments: refresh all of them. */
const useDepartmentMutation = <T>(
  mutationFn: (tenantId: string, input: T) => Promise<unknown>,
  message: string,
) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => mutationFn(tenantId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: workspaceKeys.scope(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['documents', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['obligations', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: message },
  });
};

export const useCreateDepartment = () => {
  const { t } = useTranslation();
  return useDepartmentMutation(
    (tenantId, input: DepartmentSaveInput) => departmentApi.create(tenantId, input),
    t('departments.created'),
  );
};

export const useUpdateDepartment = () => {
  const { t } = useTranslation();
  return useDepartmentMutation(
    (tenantId, input: { id: string; input: DepartmentSaveInput }) =>
      departmentApi.update(tenantId, input.id, input.input),
    t('departments.saved'),
  );
};

export const useDeleteDepartment = () => {
  const { t } = useTranslation();
  return useDepartmentMutation(
    (tenantId, id: string) => departmentApi.remove(tenantId, id),
    t('departments.deleted'),
  );
};

export const useSetMemberDepartment = () => {
  const { t } = useTranslation();
  return useDepartmentMutation(
    (tenantId, input: { membershipId: string; departmentId: string | null }) =>
      departmentApi.setMember(tenantId, input.membershipId, input.departmentId),
    t('departments.memberMoved'),
  );
};

export const useSetDocumentDepartment = () => {
  const { t } = useTranslation();
  return useDepartmentMutation(
    (tenantId, input: { documentId: string; departmentId: string | null }) =>
      departmentApi.setDocument(tenantId, input.documentId, input.departmentId),
    t('departments.documentMoved'),
  );
};
