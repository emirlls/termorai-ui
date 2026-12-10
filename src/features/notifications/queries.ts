import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLiveStore } from '@/shared/live/liveStore';
import { notificationApi } from './api';

/** Without the live stream the badge still catches up now and then. */
const FALLBACK_POLL_MS = 60_000;

export const notificationKeys = {
  all: () => ['notifications'] as const,
  list: () => ['notifications', 'list'] as const,
  unread: () => ['notifications', 'unread'] as const,
};

export const useNotifications = (enabled: boolean) =>
  useQuery({
    queryKey: notificationKeys.list(),
    queryFn: async () => (await notificationApi.list()).items,
    enabled,
  });

export const useUnreadNotificationCount = () =>
  useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: notificationApi.unreadCount,
    refetchInterval: () => (useLiveStore.getState().connected ? false : FALLBACK_POLL_MS),
  });

const useNotificationMutation = <T>(mutationFn: (input: T) => Promise<void>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: notificationKeys.all() }),
  });
};

export const useMarkNotificationRead = () => useNotificationMutation(notificationApi.markRead);

export const useMarkAllNotificationsRead = () => useNotificationMutation(() => notificationApi.markAllRead());
