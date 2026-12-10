import { ClipboardCheck, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { MAX_PAGE_SIZE } from '@/shared/api/types';
import { ReviewPermissions } from '@/shared/domain/permissions';
import { Button } from '@/shared/ui/Button';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { useReviewTasks } from '../queries';
import { CreateReviewDialog } from './CreateReviewDialog';
import { ReviewTaskList } from './ReviewTaskList';

/** The document's review tasks, with a new one for those who manage reviews. */
export function DocumentReviews({ documentId, archived }: { documentId: string; archived: boolean }) {
  const { t } = useTranslation();
  const tasks = useReviewTasks({ documentId, maxResultCount: MAX_PAGE_SIZE });
  const [creating, setCreating] = useState(false);

  const action = !archived && (
    <Can permission={ReviewPermissions.Manage}>
      <Button onClick={() => setCreating(true)}>
        <Plus /> {t('reviews.create')}
      </Button>
    </Can>
  );

  return (
    <div className="space-y-4">
      {tasks.isPending ? (
        <Skeleton className="h-40" />
      ) : tasks.isError ? (
        <ErrorState error={tasks.error} onRetry={() => tasks.refetch()} />
      ) : tasks.data.items.length === 0 ? (
        <EmptyState icon={<ClipboardCheck />} title={t('reviews.noneForDocument')} action={action} />
      ) : (
        <>
          <div className="flex justify-end">{action}</div>
          <ReviewTaskList tasks={tasks.data.items} showDocument={false} />
        </>
      )}
      {creating && <CreateReviewDialog documentId={documentId} onClose={() => setCreating(false)} />}
    </div>
  );
}
