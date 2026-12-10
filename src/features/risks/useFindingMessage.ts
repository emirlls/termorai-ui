import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RiskRuleType } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { useServerText } from '@/shared/localization/useFailureReason';
import type { RiskFinding } from './types';

/** The finding's sentence from the API's texts with its arguments; the rule's name while the texts load. */
export const useFindingMessage = () => {
  const { t } = useTranslation();
  const serverText = useServerText();
  return useCallback(
    (finding: Pick<RiskFinding, 'messageCode' | 'messageArguments' | 'ruleType'>) =>
      serverText(
        finding.messageCode,
        finding.ruleType != null
          ? t(`enums.RiskRuleType.${enumName(RiskRuleType, finding.ruleType)}`)
          : t('findings.aiFinding'),
        finding.messageArguments,
      ),
    [serverText, t],
  );
};
