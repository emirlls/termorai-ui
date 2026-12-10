import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import { MAX_PAGE_SIZE } from '@/shared/api/types';
import { collectionApi } from './api';
import type { CollectionListInput, CollectionSaveInput } from './types';

export const collectionKeys = {
  all: (tenantId: string) => ['collections', tenantId] as const,
  list: (tenantId: string, input: CollectionListInput) => ['collections', tenantId, 'list', input] as const,
  detail: (tenantId: string, id: string) => ['collections', tenantId, 'detail', id] as const,
  members: (tenantId: string, id: string) => ['collections', tenantId, 'members', id] as const,
};

export const useCollections = (input: CollectionListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: collectionKeys.list(tenantId, input),
    queryFn: () => collectionApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};

/** Every readable, active collection (pickers, names): the first page at the API's largest page size. */
export const useCollectionOptions = () => useCollections({ maxResultCount: MAX_PAGE_SIZE });

/** Collection names by id, for lists that only carry the id. */
export const useCollectionNames = () => {
  const { data } = useCollectionOptions();
  return new Map((data?.items ?? []).map((collection) => [collection.id, collection.name]));
};

export const useCollection = (id: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: collectionKeys.detail(tenantId, id),
    queryFn: () => collectionApi.get(tenantId, id),
  });
};

export const useCollectionMembers = (id: string, enabled = true) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: collectionKeys.members(tenantId, id),
    queryFn: () => collectionApi.getMembers(tenantId, id),
    enabled,
  });
};

export const useSaveCollection = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CollectionSaveInput }) =>
      id ? collectionApi.update(tenantId, id, input) : collectionApi.create(tenantId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: collectionKeys.all(tenantId) }),
    meta: { successMessage: t('collections.saved') },
  });
};

export const useArchiveCollection = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => collectionApi.archive(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: collectionKeys.all(tenantId) }),
    meta: { successMessage: t('collections.archived') },
  });
};

export const useSetCollectionMembers = (id: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (userIds: string[]) => collectionApi.setMembers(tenantId, id, userIds),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: collectionKeys.all(tenantId) }),
    meta: { successMessage: t('collections.accessSaved') },
  });
};
