import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import type { ReviewTaskStatus } from '@/shared/domain/enums';
import { reviewApi } from './api';
import type { ReviewTaskCreateInput, ReviewTaskDetail, ReviewTaskListInput } from './types';

export const reviewKeys = {
  all: (tenantId: string) => ['reviews', tenantId] as const,
  list: (tenantId: string, input: ReviewTaskListInput) => ['reviews', tenantId, 'list', input] as const,
  detail: (tenantId: string, id: string) => ['reviews', tenantId, 'detail', id] as const,
};

export const useReviewTasks = (input: ReviewTaskListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: reviewKeys.list(tenantId, input),
    queryFn: () => reviewApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};

export const useReviewTask = (id: string) => {
  const tenantId = useTenantId();
  return useQuery({ queryKey: reviewKeys.detail(tenantId, id), queryFn: () => reviewApi.get(tenantId, id) });
};

/** Every change answers with the whole task, which replaces the cached detail; lists and the overview reload. */
const useTaskMutation = <T>(
  request: (tenantId: string, input: T) => Promise<ReviewTaskDetail>,
  message: string,
) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => request(tenantId, input),
    onSuccess: (detail) => {
      queryClient.setQueryData(reviewKeys.detail(tenantId, detail.task.id), detail);
      void queryClient.invalidateQueries({ queryKey: [...reviewKeys.all(tenantId), 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: message },
  });
};

export const useCreateReviewTask = () => {
  const { t } = useTranslation();
  return useTaskMutation(
    (tenantId, input: ReviewTaskCreateInput) => reviewApi.create(tenantId, input),
    t('reviews.created'),
  );
};

export const useAssignReviewTask = (id: string) => {
  const { t } = useTranslation();
  return useTaskMutation(
    (tenantId, input: { assigneeUserId: string | null; dueDate: string | null }) =>
      reviewApi.assign(tenantId, id, input),
    t('reviews.assigned'),
  );
};

export const useTransitionReviewTask = (id: string) => {
  const { t } = useTranslation();
  return useTaskMutation(
    (tenantId, input: { status: ReviewTaskStatus; note: string | null }) =>
      reviewApi.transition(tenantId, id, input),
    t('reviews.transitioned'),
  );
};

export const useCommentReviewTask = (id: string) => {
  const { t } = useTranslation();
  return useTaskMutation(
    (tenantId, text: string) => reviewApi.comment(tenantId, id, text),
    t('reviews.commented'),
  );
};
