import { useTranslation } from 'react-i18next';
import { ReviewTaskStatus } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { reviewStatusTone } from '../model/workflow';

export function ReviewStatusBadge({ status }: { status: ReviewTaskStatus }) {
  const { t } = useTranslation();
  return (
    <Badge tone={reviewStatusTone(status)}>
      {t(`enums.ReviewTaskStatus.${enumName(ReviewTaskStatus, status)}`)}
    </Badge>
  );
}
