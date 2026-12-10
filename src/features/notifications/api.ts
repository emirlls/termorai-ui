import { TERMORAI, api } from '@/shared/api/http';
import type { AppNotification } from './types';

const BASE = `${TERMORAI}/notifications`;

export const notificationApi = {
  list: () => api.get<{ items: AppNotification[] }>(BASE),
  unreadCount: () => api.get<number>(`${BASE}/unread-count`),
  markRead: (id: string) => api.post<void>(`${BASE}/${id}/read`),
  markAllRead: () => api.post<void>(`${BASE}/read-all`),
};
