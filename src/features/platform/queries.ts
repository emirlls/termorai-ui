import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { platformApi } from './api';
import type { PlatformWorkspaceCreateInput } from './types';

export const usePlatformWorkspaces = (input: {
  filter?: string;
  skipCount?: number;
  maxResultCount?: number;
}) =>
  useQuery({
    queryKey: ['platform', 'workspaces', input],
    queryFn: () => platformApi.list(input),
    placeholderData: keepPreviousData,
  });

export const useCreatePlatformWorkspace = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: PlatformWorkspaceCreateInput) => platformApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['platform', 'workspaces'] }),
    meta: { successMessage: t('platform.created') },
  });
};
