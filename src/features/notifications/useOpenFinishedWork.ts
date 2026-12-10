import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useWorkspaceStore } from '@/features/workspaces/workspaceStore';
import { notificationTarget, type NotificationSubject } from './model/notificationTarget';

/** Opens the page of finished work, selecting its workspace first when needed. */
export const useOpenFinishedWork = () => {
  const navigate = useNavigate();
  const currentTenantId = useWorkspaceStore((s) => s.tenantId);
  const select = useWorkspaceStore((s) => s.select);
  return useCallback(
    (work: NotificationSubject) => {
      const target = notificationTarget(work);
      if (target.tenantId && target.tenantId !== currentTenantId) select(target.tenantId);
      navigate(target.path);
    },
    [currentTenantId, navigate, select],
  );
};
