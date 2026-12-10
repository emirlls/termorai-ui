import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { ReviewTaskStatus } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { ReviewTaskList } from '../components/ReviewTaskList';
import { useReviewTasks } from '../queries';

/** The review queue: tasks of the readable documents, the user's own first by default. */
export default function ReviewsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('reviews.title'));
  const [status, setStatus] = useState<ReviewTaskStatus | ''>('');
  const [assignedToMe, setAssignedToMe] = useState(true);
  const [page, setPage] = useState(1);
  const tasks = useReviewTasks({
    status: status === '' ? undefined : status,
    assignedToMe,
    ...pageRequest(page),
  });

  return (
    <div className="space-y-6">
      <PageHeader icon={<ClipboardCheck />} title={t('reviews.title')} description={t('reviews.subtitle')} />
      <Toolbar>
        <Select
          aria-label={t('reviews.status')}
          className="w-auto"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value === '' ? '' : (Number(e.target.value) as ReviewTaskStatus));
            setPage(1);
          }}
        >
          <option value="">{t('reviews.allStatuses')}</option>
          {enumValues(ReviewTaskStatus).map((value) => (
            <option key={value} value={value}>
              {t(`enums.ReviewTaskStatus.${enumName(ReviewTaskStatus, value)}`)}
            </option>
          ))}
        </Select>
        <Checkbox
          checked={assignedToMe}
          onCheckedChange={(checked) => {
            setAssignedToMe(checked);
            setPage(1);
          }}
          label={t('reviews.assignedToMe')}
        />
      </Toolbar>
      {tasks.isPending ? (
        <Skeleton className="h-72" />
      ) : tasks.isError ? (
        <ErrorState error={tasks.error} onRetry={() => tasks.refetch()} />
      ) : tasks.data.items.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck />}
          title={t('reviews.empty')}
          description={t('reviews.emptyText')}
        />
      ) : (
        <>
          <ReviewTaskList tasks={tasks.data.items} />
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={tasks.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
