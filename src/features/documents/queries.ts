import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '@/features/auth/queries';
import { useTenantId } from '@/features/workspaces/queries';
import { useLiveStore } from '@/shared/live/liveStore';
import { saveBlob } from '@/shared/lib/download';
import { documentApi } from './api';
import { processingPollInterval } from './model/refresh';
import { isProcessing } from './model/status';
import type { DocumentListInput } from './types';

export const documentKeys = {
  all: (tenantId: string) => ['documents', tenantId] as const,
  list: (tenantId: string, input: DocumentListInput) => ['documents', tenantId, 'list', input] as const,
  detail: (tenantId: string, id: string) => ['documents', tenantId, 'detail', id] as const,
  pages: (tenantId: string, id: string, versionId: string) =>
    ['documents', tenantId, 'pages', id, versionId] as const,
};

export const useDocuments = (input: DocumentListInput) => {
  const tenantId = useTenantId();
  const live = useLiveStore((s) => s.connected);
  return useQuery({
    queryKey: documentKeys.list(tenantId, input),
    queryFn: () => documentApi.list(tenantId, input),
    placeholderData: keepPreviousData,
    // Other members' uploads send no live event here, so a list with work in progress refreshes itself.
    refetchInterval: (query) =>
      processingPollInterval({
        processing: !!query.state.data?.items.some((document) => isProcessing(document.status)),
        liveConnected: live,
        uploadedByMe: false,
      }),
  });
};

export const useDocument = (id: string) => {
  const tenantId = useTenantId();
  const userId = useCurrentUser()?.id;
  const live = useLiveStore((s) => s.connected);
  return useQuery({
    queryKey: documentKeys.detail(tenantId, id),
    queryFn: () => documentApi.get(tenantId, id),
    refetchInterval: (query) => {
      const detail = query.state.data;
      if (!detail) return false;
      const current = detail.versions.find((version) => version.id === detail.document.currentVersionId);
      return processingPollInterval({
        processing: isProcessing(detail.document.status),
        liveConnected: live,
        uploadedByMe: current?.uploadedByUserId === userId,
      });
    },
  });
};

export const useDocumentPages = (id: string, versionId: string | null | undefined) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: documentKeys.pages(tenantId, id, versionId ?? ''),
    queryFn: () => documentApi.getPages(tenantId, id, versionId!),
    enabled: !!versionId,
    staleTime: Infinity,
  });
};

export const useUploadDocument = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: { collectionId: string; title: string | null; file: File }) =>
      documentApi.upload(tenantId, input),
    onSuccess: (detail) => {
      queryClient.setQueryData(documentKeys.detail(tenantId, detail.document.id), detail);
      void queryClient.invalidateQueries({ queryKey: documentKeys.all(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: t('documents.uploaded') },
  });
};

export const useUploadVersion = (id: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (file: File) => documentApi.uploadVersion(tenantId, id, file),
    onSuccess: (detail) => {
      queryClient.setQueryData(documentKeys.detail(tenantId, id), detail);
      void queryClient.invalidateQueries({ queryKey: documentKeys.all(tenantId) });
    },
    meta: { successMessage: t('documents.versionUploaded') },
  });
};

export const useArchiveDocument = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => documentApi.archive(tenantId, id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: documentKeys.all(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: t('documents.archived') },
  });
};

export const useRetryProcessing = (id: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: () => documentApi.retry(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: documentKeys.all(tenantId) }),
    meta: { successMessage: t('documents.retried') },
  });
};

/** Downloads a version's original file as a blob, so the token never appears in a URL. */
export const useDownloadVersion = (id: string) => {
  const tenantId = useTenantId();
  return useMutation({
    mutationFn: async ({ versionId, fileName }: { versionId: string; fileName: string }) =>
      saveBlob(await documentApi.download(tenantId, id, versionId), fileName),
  });
};
