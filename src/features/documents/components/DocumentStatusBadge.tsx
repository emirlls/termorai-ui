import { useTranslation } from 'react-i18next';
import { DocumentStatus } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Badge, LiveDot } from '@/shared/ui/Badge';
import { documentStatusTone, isProcessing } from '../model/status';

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  const { t } = useTranslation();
  return (
    <Badge tone={documentStatusTone(status)}>
      {isProcessing(status) && <LiveDot />}
      {t(`enums.DocumentStatus.${enumName(DocumentStatus, status)}`)}
    </Badge>
  );
}
