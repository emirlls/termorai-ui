import { ClipboardCheck, FileText, History, MessageSquare, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { useMemberNames } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { ReviewTaskStatus } from '@/shared/domain/enums';
import { ReviewPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime, fromDateTimeLocalInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input, Textarea } from '@/shared/ui/Form';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { MemberSelect } from '../components/MemberSelect';
import { ReviewStatusBadge } from '../components/ReviewStatusBadge';
import { availableTransitions, isDecision, REVIEW_COMMENT_MAX, REVIEW_NOTE_MAX } from '../model/workflow';
import {
  useAssignReviewTask,
  useCommentReviewTask,
  useReviewTask,
  useTransitionReviewTask,
} from '../queries';
import type { ReviewTaskDetail } from '../types';

function TransitionCard({ detail }: { detail: ReviewTaskDetail }) {
  const { t } = useTranslation();
  const permissions = useWorkspacePermissions();
  const userId = useCurrentUser()?.id;
  const transition = useTransitionReviewTask(detail.task.id);
  const [note, setNote] = useState('');
  const isAssignee = !!userId && detail.task.assigneeUserId === userId;
  const targets = availableTransitions(detail.task.status, {
    canManage: permissions.has(ReviewPermissions.Manage),
    canDecide: permissions.has(ReviewPermissions.Decide),
    isAssignee,
  });
  const decisionWaits =
    detail.task.status === ReviewTaskStatus.InReview &&
    !targets.some(isDecision) &&
    permissions.has(ReviewPermissions.Decide);

  if (targets.length === 0)
    return decisionWaits ? <p className="text-sm text-muted">{t('reviews.onlyAssigneeDecides')}</p> : null;

  return (
    <Card>
      <CardHeader title={t('reviews.nextStep')} description={t('reviews.nextStepText')} />
      <CardContent className="space-y-3">
        <Field label={t('reviews.note')} optional optionalLabel={t('common.optional')}>
          <Textarea
            rows={2}
            maxLength={REVIEW_NOTE_MAX}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          {targets.map((status) => (
            <Button
              key={status}
              variant={
                status === ReviewTaskStatus.Rejected
                  ? 'danger'
                  : status === ReviewTaskStatus.Approved
                    ? 'primary'
                    : 'secondary'
              }
              loading={transition.isPending && transition.variables?.status === status}
              disabled={transition.isPending}
              onClick={() =>
                transition.mutate({ status, note: note.trim() || null }, { onSuccess: () => setNote('') })
              }
            >
              {t(`reviews.to.${enumName(ReviewTaskStatus, status)}`)}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function AssignmentCard({ detail }: { detail: ReviewTaskDetail }) {
  const { t } = useTranslation();
  const assign = useAssignReviewTask(detail.task.id);
  const [assignee, setAssignee] = useState(detail.task.assigneeUserId ?? '');
  const [due, setDue] = useState(toDateTimeLocalInput(detail.task.dueDate));

  return (
    <Card>
      <CardHeader icon={<UserRound />} title={t('reviews.assignment')} />
      <CardContent className="space-y-3">
        <Field label={t('reviews.assignee')}>
          <MemberSelect value={assignee} onChange={(e) => setAssignee(e.target.value)} />
        </Field>
        <Field label={t('reviews.dueDate')} optional optionalLabel={t('common.optional')}>
          <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
        </Field>
        <Button
          variant="secondary"
          loading={assign.isPending}
          onClick={() =>
            assign.mutate({ assigneeUserId: assignee || null, dueDate: fromDateTimeLocalInput(due) })
          }
        >
          {t('common.saveChanges')}
        </Button>
      </CardContent>
    </Card>
  );
}

function CommentsCard({ detail }: { detail: ReviewTaskDetail }) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  const comment = useCommentReviewTask(detail.task.id);
  const [text, setText] = useState('');

  return (
    <Card>
      <CardHeader icon={<MessageSquare />} title={t('reviews.comments')} />
      <CardContent className="space-y-4">
        {detail.comments.length === 0 ? (
          <p className="text-sm text-muted">{t('reviews.noComments')}</p>
        ) : (
          <ul className="space-y-3">
            {detail.comments.map((item) => {
              const name = memberName(item.authorUserId) ?? t('common.someone');
              return (
                <li key={item.id} className="flex gap-3">
                  <Avatar name={name} size="sm" />
                  <div className="min-w-0 flex-1 rounded-xl bg-surface-2 px-3 py-2">
                    <p className="text-xs text-muted">
                      <span className="font-medium text-foreground">{name}</span> ·{' '}
                      {formatDateTime(item.createdAt)}
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) comment.mutate(text.trim(), { onSuccess: () => setText('') });
          }}
        >
          <Textarea
            rows={3}
            maxLength={REVIEW_COMMENT_MAX}
            placeholder={t('reviews.commentPlaceholder')}
            aria-label={t('reviews.addComment')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={!text.trim()} loading={comment.isPending}>
            {t('reviews.addComment')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function HistoryCard({ detail }: { detail: ReviewTaskDetail }) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  return (
    <Card>
      <CardHeader icon={<History />} title={t('reviews.history')} />
      <CardContent>
        {detail.history.length === 0 ? (
          <p className="text-sm text-muted">{t('reviews.noHistory')}</p>
        ) : (
          <ol className="space-y-3 border-l border-border pl-4">
            {detail.history.map((change, index) => (
              <li key={index} className="relative text-sm">
                <span
                  className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <p className="flex flex-wrap items-center gap-1.5">
                  <ReviewStatusBadge status={change.fromStatus} /> →{' '}
                  <ReviewStatusBadge status={change.toStatus} />
                </p>
                <p className="mt-1 text-xs text-muted">
                  {memberName(change.changedByUserId) ?? t('common.someone')} ·{' '}
                  {formatDateTime(change.changedAt)}
                </p>
                {change.note && <p className="mt-1 text-sm">{change.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReviewDetailPage() {
  const { t } = useTranslation();
  const { taskId = '' } = useParams();
  const detail = useReviewTask(taskId);
  const memberName = useMemberNames();
  const canManage = useWorkspacePermissions().has(ReviewPermissions.Manage);
  useDocumentTitle(detail.data?.task.title ?? t('reviews.title'));

  if (detail.isPending) return <Skeleton className="h-96" />;
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;

  const { task } = detail.data;
  const closed = task.status === ReviewTaskStatus.Archived;

  return (
    <div className="space-y-6">
      <PageHeader
        hero
        back={{ to: paths.reviews, label: t('reviews.title') }}
        icon={<ClipboardCheck />}
        title={task.title}
        description={<ReviewStatusBadge status={task.status} />}
      >
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <Link
            to={paths.document(task.documentId)}
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <FileText className="size-4" /> {task.documentTitle ?? t('common.untitled')}
          </Link>
          <span>
            {t('reviews.assigneeIs', { name: memberName(task.assigneeUserId) ?? t('reviews.unassigned') })}
          </span>
          {task.dueDate && <span>{t('reviews.dueIs', { date: formatDateTime(task.dueDate) })}</span>}
          <span>{t('reviews.createdAt', { date: formatDateTime(task.creationTime) })}</span>
        </div>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {!closed && <TransitionCard detail={detail.data} />}
          <CommentsCard detail={detail.data} />
        </div>
        <div className="space-y-6">
          {!closed && canManage && <AssignmentCard key={task.assigneeUserId ?? ''} detail={detail.data} />}
          <HistoryCard detail={detail.data} />
        </div>
      </div>
    </div>
  );
}
