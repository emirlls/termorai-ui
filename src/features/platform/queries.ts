import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { platformApi } from './api';
import type { PlatformAuditFilter, PlatformSettings, PlatformWorkspaceCreateInput } from './types';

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

export const usePlatformUsers = (input: { filter?: string; skipCount?: number; maxResultCount?: number }) =>
  useQuery({
    queryKey: ['platform', 'users', input],
    queryFn: () => platformApi.users(input),
    placeholderData: keepPreviousData,
  });

export const usePlatformAudit = (input: PlatformAuditFilter) =>
  useQuery({
    queryKey: ['platform', 'audit', input],
    queryFn: () => platformApi.audit(input),
    placeholderData: keepPreviousData,
  });

const settingsKey = ['platform', 'settings'] as const;

export const usePlatformSettings = () =>
  useQuery({ queryKey: settingsKey, queryFn: platformApi.getSettings });

export const useUpdatePlatformSettings = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: PlatformSettings) => platformApi.updateSettings(input),
    onSuccess: (settings) => queryClient.setQueryData(settingsKey, settings),
    meta: { successMessage: t('platform.settings.saved') },
  });
};

export const useCreatePlatformWorkspace = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: PlatformWorkspaceCreateInput) => platformApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['platform', 'workspaces'] }),
    meta: { successMessage: t('platform.created') },
  });
};
