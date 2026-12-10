import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LiveEventKind } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { useFailureReason } from '@/shared/localization/useFailureReason';
import type { FinishedWork } from './types';

/** The sentence telling the user that a piece of work finished, with the reason when it failed. */
export const useFinishedWorkText = () => {
  const { t } = useTranslation();
  const reason = useFailureReason();
  return useCallback(
    (work: FinishedWork) =>
      t(`notifications.${enumName(LiveEventKind, work.kind)}.${work.succeeded ? 'done' : 'failed'}`, {
        subject: work.subject ?? t('notifications.untitled'),
        reason: reason(work.failureCode),
      }),
    [t, reason],
  );
};
