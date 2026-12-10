import { CalendarClock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMemberNames } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { formatDate, isPast } from '@/shared/lib/datetime';
import { ListCard, ListRowLink } from '@/shared/ui/ListCard';
import { ReviewTaskStatus } from '@/shared/domain/enums';
import type { ReviewTask } from '../types';
import { ReviewStatusBadge } from './ReviewStatusBadge';

const isOpen = (status: ReviewTaskStatus) =>
  status !== ReviewTaskStatus.Approved &&
  status !== ReviewTaskStatus.Rejected &&
  status !== ReviewTaskStatus.Archived;

export function ReviewTaskList({
  tasks,
  showDocument = true,
}: {
  tasks: ReviewTask[];
  showDocument?: boolean;
}) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  return (
    <ListCard>
      {tasks.map((task) => {
        const overdue = isOpen(task.status) && isPast(task.dueDate);
        return (
          <ListRowLink key={task.id} to={paths.review(task.id)}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{task.title}</p>
                <p className="truncate text-xs text-muted">
                  {[
                    showDocument && task.documentTitle,
                    memberName(task.assigneeUserId) ?? t('reviews.unassigned'),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              {task.dueDate && (
                <span
                  className={cn(
                    'flex items-center gap-1 text-xs',
                    overdue ? 'font-medium text-danger' : 'text-muted',
                  )}
                >
                  <CalendarClock className="size-3.5" />
                  {overdue
                    ? t('reviews.overdue', { date: formatDate(task.dueDate) })
                    : formatDate(task.dueDate)}
                </span>
              )}
              <ReviewStatusBadge status={task.status} />
            </div>
          </ListRowLink>
        );
      })}
    </ListCard>
  );
}
