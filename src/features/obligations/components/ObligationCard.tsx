import { CalendarClock, FileText, Pencil, Repeat, Trash2, UserCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { useFieldLabel } from '@/features/extraction/useFieldLabel';
import { useMemberNames, useWorkspaceMembers } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { ObligationRecurrence, ObligationSource, ObligationStatus } from '@/shared/domain/enums';
import { DocumentPermissions, ObligationPermissions } from '@/shared/domain/permissions';
import { formatCalendarDate, formatDate } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Select } from '@/shared/ui/Form';
import { urgencyOf, urgencyTone } from '../model/obligation';
import { useAssignObligation, useDeleteObligation, useUpdateObligationStatus } from '../queries';
import type { Obligation } from '../types';
import { useObligationName } from '../useObligationName';
import { ObligationFormDialog } from './ObligationFormDialog';
import { ObligationStatusDialog } from './ObligationStatusDialog';

/**
 * Everyone active for a contract manager; a department manager hands the department's obligations out only to
 * its members (the server enforces the same).
 */
function AssigneePicker({ obligation, departmentOnly }: { obligation: Obligation; departmentOnly: boolean }) {
  const { t } = useTranslation();
  const members = useWorkspaceMembers();
  const assign = useAssignObligation();
  const userId = useCurrentUser()?.id;
  const myDepartment = members.data?.find((member) => member.userId === userId)?.departmentId ?? null;
  if (departmentOnly && (!myDepartment || obligation.departmentId !== myDepartment)) return null;
  return (
    <Select
      aria-label={t('obligations.assignee')}
      className="h-8 w-auto text-xs"
      value={obligation.assigneeUserId ?? ''}
      disabled={assign.isPending}
      onChange={(e) => assign.mutate({ id: obligation.id, assigneeUserId: e.target.value || null })}
    >
      <option value="">{t('obligations.ownerByDefault')}</option>
      {members.data
        ?.filter((member) => member.isActive && (!departmentOnly || member.departmentId === myDepartment))
        .map((member) => (
          <option key={member.userId} value={member.userId}>
            {member.fullName || member.userName || member.email}
          </option>
        ))}
    </Select>
  );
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
          <Badge tone="outline">{derived ? t('obligations.derived') : t('obligations.manual')}</Badge>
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
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <UserRound className="size-3.5" />
            {obligation.assigneeUserId === userId
              ? t('obligations.assignedToYou')
              : (memberName(obligation.assigneeUserId) ?? t('obligations.ownerByDefault'))}
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {canAssign && open && <AssigneePicker obligation={obligation} departmentOnly={!canManage} />}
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
