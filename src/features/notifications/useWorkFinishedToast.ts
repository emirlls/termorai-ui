import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { toast } from 'sonner';
import { LiveEventKind } from '@/shared/domain/enums';
import { notificationTarget } from './model/notificationTarget';
import type { FinishedWork } from './types';
import { useFinishedWorkText } from './useFinishedWorkText';
import { useOpenFinishedWork } from './useOpenFinishedWork';

/**
 * A short message when work finishes while the site is open. Not for assistant answers (the user is watching the
 * conversation) and not when the user is already on the page of the result.
 */
export const useWorkFinishedToast = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const text = useFinishedWorkText();
  const open = useOpenFinishedWork();
  return useCallback(
    (work: FinishedWork) => {
      const { path } = notificationTarget(work);
      if (work.kind === LiveEventKind.AssistantAnswer || path.startsWith(pathname + '?') || path === pathname)
        return;
      const show = work.succeeded ? toast.success : toast.error;
      show(text(work), { action: { label: t('notifications.open'), onClick: () => open(work) } });
    },
    [open, pathname, t, text],
  );
};
