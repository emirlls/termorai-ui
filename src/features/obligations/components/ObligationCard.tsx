import {
  CalendarClock,
  CalendarRange,
  FileText,
  Pencil,
  Repeat,
  Trash2,
  UserCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { useFieldLabel } from '@/features/extraction/useFieldLabel';
import { useMemberNames, useWorkspaceMembers } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import {
  ObligationAnchor,
  ObligationCategory,
  ObligationOffsetUnit,
  ObligationPriority,
  ObligationRecurrence,
  ObligationSource,
  ObligationStatus,
  ResponsibleParty,
} from '@/shared/domain/enums';
import { DocumentPermissions, ObligationPermissions } from '@/shared/domain/permissions';
import { formatCalendarDate, formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { splitOffset, urgencyOf, urgencyTone } from '../model/obligation';
import { useDeleteObligation, useUpdateObligationStatus } from '../queries';
import type { Obligation } from '../types';
import { useObligationName } from '../useObligationName';
import { AssigneesDialog } from './AssigneesDialog';
import { EvidenceList } from './EvidenceList';
import { ObligationFormDialog } from './ObligationFormDialog';
import { PendingChangeNotice } from './PendingChangeNotice';
import { SourceQuote } from './SourceQuote';
import { ObligationStatusDialog } from './ObligationStatusDialog';

/** "10 business days before the end date", or nothing for a fixed date. */
function useScheduleText() {
  const { t } = useTranslation();
  return (obligation: Obligation) => {
    if (obligation.anchor === ObligationAnchor.FixedDate) return null;
    const { amount, direction } = splitOffset(obligation.offsetValue);
    return t(`obligations.relative.${direction}`, {
      anchor: t(`obligations.anchorOf.${enumName(ObligationAnchor, obligation.anchor)}`),
      amount,
      unit: t(`obligations.unitShort.${enumName(ObligationOffsetUnit, obligation.offsetUnit)}`),
    });
  };
}

/** The countdown of an open obligation, or what happened to a closed one. */
function DueText({ obligation }: { obligation: Obligation }) {
  const { t } = useTranslation();
  if (obligation.status !== ObligationStatus.Open)
    return <>{t(`enums.ObligationStatus.${enumName(ObligationStatus, obligation.status)}`)}</>;
  if (obligation.isOverdue) return <>{t('obligations.overdueBy', { count: -obligation.daysLeft })}</>;
  if (obligation.daysLeft === 0) return <>{t('obligations.dueToday')}</>;
  return <>{t('obligations.dueIn', { count: obligation.daysLeft })}</>;
}

/** One obligation: what is due when, where it comes from, who owns it, and what can be done with it. */
export function ObligationCard({
  obligation,
  showDocument = false,
}: {
  obligation: Obligation;
  showDocument?: boolean;
}) {
  const { t } = useTranslation();
  const name = useObligationName();
  const fieldLabel = useFieldLabel();
  const memberName = useMemberNames();
  const userId = useCurrentUser()?.id;
  const permissions = useWorkspacePermissions();
  const canComplete = permissions.has(ObligationPermissions.Complete);
  const canManage = permissions.has(ObligationPermissions.Manage);
  const canAssign = canManage || permissions.has(ObligationPermissions.Assign);
  /** Employees see their obligations without access to the contract itself. */
  const canReadDocument = permissions.has(DocumentPermissions.Default);
  const reopen = useUpdateObligationStatus();
  const remove = useDeleteObligation();
  const confirm = useConfirm();
  const [closing, setClosing] = useState<
    typeof ObligationStatus.Completed | typeof ObligationStatus.Dismissed | null
  >(null);
  const [editing, setEditing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const scheduleText = useScheduleText();
  const members = useWorkspaceMembers();
  const myDepartment = members.data?.find((member) => member.userId === userId)?.departmentId ?? null;
  /** A department manager hands out only the obligations of their own department's contracts. */
  const mayAssign =
    canManage || (canAssign && myDepartment !== null && obligation.departmentId === myDepartment);
  const assigneeNames = obligation.assigneeUserIds.map((id) =>
    id === userId ? t('obligations.you') : (memberName(id) ?? t('obligations.someone')),
  );
  const schedule = scheduleText(obligation);
  const moved = obligation.dueDate !== obligation.scheduledDate;
  const urgency = urgencyOf(obligation);
  const derived = obligation.source === ObligationSource.Derived;
  const open = obligation.status === ObligationStatus.Open;

  return (
    <Card>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={urgencyTone(urgency)}>
            <CalendarClock /> <DueText obligation={obligation} />
          </Badge>
          <Badge tone="outline">
            {t(`obligations.sourceOf.${enumName(ObligationSource, obligation.source)}`)}
          </Badge>
          {obligation.category !== ObligationCategory.Other && (
            <Badge tone="info">
              {t(`enums.ObligationCategory.${enumName(ObligationCategory, obligation.category)}`)}
            </Badge>
          )}
          {obligation.priority === ObligationPriority.High && (
            <Badge tone="danger">{t('enums.ObligationPriority.High')}</Badge>
          )}
          {obligation.recurrence !== ObligationRecurrence.None && (
            <Badge tone="outline">
              <Repeat />{' '}
              {t(`enums.ObligationRecurrence.${enumName(ObligationRecurrence, obligation.recurrence)}`)}
            </Badge>
          )}
          {derived &&
            (obligation.isHumanVerified ? (
              <Badge tone="success">
                <UserCheck /> {t('obligations.verified')}
              </Badge>
            ) : (
              <Badge tone="warning">{t('obligations.unverified')}</Badge>
            ))}
          <span className="ml-auto text-sm font-semibold tabular-nums">
            {formatCalendarDate(obligation.dueDate)}
          </span>
        </div>

        <p className="font-medium">{name(obligation)}</p>

        {obligation.pendingChange && (
          <PendingChangeNotice
            obligation={obligation}
            change={obligation.pendingChange}
            canDecide={canManage}
          />
        )}

        {obligation.responsibleParty !== ResponsibleParty.Unknown && (
          <p className="text-xs text-muted">
            {t('obligations.responsibleParty')}:{' '}
            {t(`enums.ResponsibleParty.${enumName(ResponsibleParty, obligation.responsibleParty)}`)}
          </p>
        )}

        {obligation.sourceExcerpt && (
          <SourceQuote
            documentId={obligation.documentId}
            text={obligation.sourceExcerpt}
            clauseNumber={obligation.sourceClauseNumber}
            pageNumber={obligation.sourcePageNumber}
            canOpen={canReadDocument}
          />
        )}

        {(schedule || moved) && (
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <CalendarRange className="size-3.5" />
            {schedule}
            {schedule && moved && ' · '}
            {moved &&
              t('obligations.movedFrom', {
                date: formatCalendarDate(obligation.scheduledDate),
              })}
          </p>
        )}

        {showDocument &&
          (canReadDocument ? (
            <Link
              to={paths.document(obligation.documentId, 'obligations')}
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <FileText className="size-4" /> {obligation.documentTitle ?? t('common.untitled')}
            </Link>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-sm text-muted">
              <FileText className="size-4" /> {obligation.documentTitle ?? t('common.untitled')}
            </p>
          ))}

        {derived && obligation.sourceFieldKeys.length > 0 && (
          <p className="text-xs text-muted">
            {t('obligations.from')}{' '}
            {canReadDocument ? (
              <Link
                to={paths.document(obligation.documentId, 'fields')}
                className="text-primary hover:underline"
              >
                {obligation.sourceFieldKeys.map(fieldLabel).join(', ')}
              </Link>
            ) : (
              obligation.sourceFieldKeys.map(fieldLabel).join(', ')
            )}
          </p>
        )}

        {obligation.description && <p className="text-sm text-muted">{obligation.description}</p>}

        <EvidenceList obligation={obligation} />

        {obligation.completedAt && (
          <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm">
            {t('obligations.lastDone', {
              who: memberName(obligation.completedByUserId) ?? t('obligations.someone'),
              when: formatDate(obligation.completedAt),
            })}
            {obligation.completionNote && <> · {obligation.completionNote}</>}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
            <UserRound className="size-3.5 shrink-0" />
            <span className="truncate">
              {assigneeNames.length > 0 ? assigneeNames.join(', ') : t('obligations.ownerByDefault')}
            </span>
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {mayAssign && open && (
              <Button variant="ghost" size="sm" onClick={() => setAssigning(true)}>
                <Users /> {t('obligations.assignees')}
              </Button>
            )}
            {canManage && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={t('obligations.edit')}
                onClick={() => setEditing(true)}
              >
                <Pencil />
              </Button>
            )}
            {canManage && !derived && (
              <Button
                variant="danger-ghost"
                size="sm"
                aria-label={t('obligations.delete')}
                loading={remove.isPending}
                onClick={async () => {
                  const ok = await confirm({
                    title: t('obligations.deleteTitle'),
                    description: t('obligations.deleteText', { name: name(obligation) }),
                    confirmLabel: t('obligations.delete'),
                    tone: 'danger',
                  });
                  if (ok) remove.mutate(obligation.id);
                }}
              >
                <Trash2 />
              </Button>
            )}
            {canComplete && open && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setClosing(ObligationStatus.Dismissed)}>
                  {t('obligations.dismiss')}
                </Button>
                <Button size="sm" onClick={() => setClosing(ObligationStatus.Completed)}>
                  {t('obligations.complete')}
                </Button>
              </>
            )}
            {canComplete && !open && (
              <Button
                variant="secondary"
                size="sm"
                loading={reopen.isPending}
                onClick={() =>
                  reopen.mutate({ id: obligation.id, status: ObligationStatus.Open, note: null })
                }
              >
                {t('obligations.reopen')}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
      {closing !== null && (
        <ObligationStatusDialog obligation={obligation} status={closing} onClose={() => setClosing(null)} />
      )}
      {assigning && (
        <AssigneesDialog
          obligation={obligation}
          departmentId={canManage ? undefined : myDepartment}
          onClose={() => setAssigning(false)}
        />
      )}
      {editing && (
        <ObligationFormDialog
          documentId={obligation.documentId}
          obligation={obligation}
          onClose={() => setEditing(false)}
        />
      )}
    </Card>
  );
}
