import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ObligationKind } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import type { Obligation } from './types';

/** A manual obligation's own title, or the name of a derived obligation's kind. */
export const useObligationName = () => {
  const { t } = useTranslation();
  return useCallback(
    (obligation: Pick<Obligation, 'title' | 'kind'>) =>
      obligation.title ?? t(`enums.ObligationKind.${enumName(ObligationKind, obligation.kind)}`),
    [t],
  );
};
