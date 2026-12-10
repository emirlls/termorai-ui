import { useTranslation } from 'react-i18next';
import { RiskSeverity } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { severityTone } from '../model/risk';

export function SeverityBadge({ severity }: { severity: RiskSeverity }) {
  const { t } = useTranslation();
  return (
    <Badge tone={severityTone(severity)}>{t(`enums.RiskSeverity.${enumName(RiskSeverity, severity)}`)}</Badge>
  );
}
