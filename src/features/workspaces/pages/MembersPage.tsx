import { zodResolver } from '@hookform/resolvers/zod';
import { Link2, MailPlus, UserMinus, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { DepartmentSelect } from '@/features/departments/components/DepartmentSelect';
import { DepartmentsCard } from '@/features/departments/components/DepartmentsCard';
import { useDepartmentName, useSetMemberDepartment } from '@/features/departments/queries';
import { WorkspaceRole } from '@/shared/domain/enums';
import { WorkspacePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDate, formatDateTime } from '@/shared/lib/datetime';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Avatar } from '@/shared/ui/Avatar';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Checkbox } from '@/shared/ui/Checkbox';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { CopyField } from '@/shared/ui/CopyField';
import { Field, Input, Select } from '@/shared/ui/Form';
import { ListCard, ListRow } from '@/shared/ui/ListCard';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { InvitationMailStatus } from '../components/InvitationMailStatus';
import { invitationLink } from '../model/invitationLink';
import { EMAIL_MAX, INVITATION_VALIDITY } from '../model/limits';
import {
  useChangeMemberRole,
  useDeactivateMember,
  useInviteMember,
  usePendingInvitations,
  useRevokeInvitation,
  useWorkspaceMembers,
} from '../queries';
import type { WorkspaceInvitation, WorkspaceMember } from '../types';

const roles = enumValues(WorkspaceRole);

function useRoleLabel() {
  const { t } = useTranslation();
  return (role: WorkspaceRole) => t(`enums.WorkspaceRole.${enumName(WorkspaceRole, role)}`);
}

function MemberRow({
  member,
  canManage,
  isSelf,
}: {
  member: WorkspaceMember;
  canManage: boolean;
  isSelf: boolean;
}) {
  const { t } = useTranslation();
  const roleLabel = useRoleLabel();
  const confirm = useConfirm();
  const changeRole = useChangeMemberRole();
  const deactivate = useDeactivateMember();
  const setDepartment = useSetMemberDepartment();
  const departmentName = useDepartmentName();
  const department = departmentName(member.departmentId);
  const name = member.fullName || member.userName || member.email || t('common.untitled');

  return (
    <ListRow className="flex flex-wrap items-center gap-3">
      <Avatar name={name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">
          {name} {isSelf && <span className="text-xs font-normal text-muted">({t('members.you')})</span>}
        </p>
        <p className="truncate text-xs text-muted">
          {member.email} · {t('members.joinedAt', { date: formatDate(member.joinedAt) })}
          {!canManage && department && <> · {department}</>}
        </p>
      </div>
      {!member.isActive && <Badge>{t('members.inactive')}</Badge>}
      {canManage && member.isActive ? (
        <>
          <DepartmentSelect
            value={member.departmentId}
            disabled={setDepartment.isPending}
            onChange={(departmentId) => setDepartment.mutate({ membershipId: member.id, departmentId })}
          />
          <Select
            aria-label={t('members.role')}
            className="w-auto"
            value={member.role}
            disabled={changeRole.isPending}
            onChange={(e) =>
              changeRole.mutate({ id: member.id, role: Number(e.target.value) as WorkspaceRole })
            }
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </Select>
          {!isSelf && (
            <Button
              variant="danger-ghost"
              size="icon-sm"
              aria-label={t('members.deactivate')}
              loading={deactivate.isPending}
              onClick={async () => {
                const ok = await confirm({
                  title: t('members.deactivateTitle'),
                  description: t('members.deactivateText', { name }),
                  confirmLabel: t('members.deactivate'),
                  tone: 'danger',
                });
                if (ok) deactivate.mutate(member.id);
              }}
            >
              <UserMinus />
            </Button>
          )}
        </>
      ) : (
        <Badge tone="primary">{roleLabel(member.role)}</Badge>
      )}
    </ListRow>
  );
}

function InvitationRow({ invitation }: { invitation: WorkspaceInvitation }) {
  const { t } = useTranslation();
  const roleLabel = useRoleLabel();
  const confirm = useConfirm();
  const revoke = useRevokeInvitation();

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{invitation.email}</p>
          <p className="text-xs text-muted">
            {roleLabel(invitation.role)},{' '}
            {t('members.expires', { date: formatDateTime(invitation.expiresAt) })}
          </p>
        </div>
        <Button
          variant="danger-ghost"
          size="sm"
          loading={revoke.isPending}
          onClick={async () => {
            const ok = await confirm({
              title: t('members.revokeTitle'),
              description: t('members.revokeText', { email: invitation.email }),
              confirmLabel: t('members.revoke'),
              tone: 'danger',
            });
            if (ok) revoke.mutate(invitation.id);
          }}
        >
          {t('members.revoke')}
        </Button>
      </div>
      {invitation.token && (
        <>
          <InvitationMailStatus invitation={invitation} />
          <CopyField
            value={invitationLink(window.location.origin, invitation.token)}
            label={t('members.link')}
          />
        </>
      )}
    </li>
  );
}

function InviteCard({ onInvited }: { onInvited: (invitation: WorkspaceInvitation) => void }) {
  const { t } = useTranslation();
  const roleLabel = useRoleLabel();
  const invite = useInviteMember();

  const schema = useMemo(
    () =>
      z.object({
        email: z.email(t('validation.email')).max(EMAIL_MAX, t('validation.maxLength', { count: EMAIL_MAX })),
        role: z.custom<WorkspaceRole>((v) => typeof v === 'number'),
        validityHours: z
          .number(t('validation.required'))
          .int()
          .min(INVITATION_VALIDITY.min, t('members.validityRange', INVITATION_VALIDITY))
          .max(INVITATION_VALIDITY.max, t('members.validityRange', INVITATION_VALIDITY)),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', role: WorkspaceRole.Reader, validityHours: INVITATION_VALIDITY.default },
  });

  return (
    <Card className="h-fit">
      <CardHeader
        icon={<MailPlus />}
        title={t('members.inviteTitle')}
        description={t('members.inviteText')}
      />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit((values) =>
            invite.mutate(
              { email: values.email.trim(), role: values.role, validityHours: values.validityHours },
              {
                onSuccess: (invitation) => {
                  onInvited(invitation);
                  reset({ ...values, email: '' });
                },
              },
            ),
          )}
        >
          <Field label={t('members.email')} error={errors.email?.message}>
            <Input type="email" autoComplete="off" {...register('email')} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('members.role')}>
              <Select {...register('role', { valueAsNumber: true })}>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabel(role)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('members.validity')} error={errors.validityHours?.message}>
              <Input
                type="number"
                inputMode="numeric"
                min={INVITATION_VALIDITY.min}
                max={INVITATION_VALIDITY.max}
                {...register('validityHours', { valueAsNumber: true })}
              />
            </Field>
          </div>
          <Button type="submit" loading={invite.isPending}>
            <MailPlus /> {t('members.send')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function InvitationsCard() {
  const { t } = useTranslation();
  const pending = usePendingInvitations(true);
  /** Invitations created on this page still carry their token: the only time a link can be shown. */
  const [created, setCreated] = useState<WorkspaceInvitation[]>([]);
  const withTokens = (pending.data ?? []).map(
    (invitation) => created.find((c) => c.id === invitation.id) ?? invitation,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <InviteCard onInvited={(invitation) => setCreated((list) => [invitation, ...list])} />
      <Card className="h-fit">
        <CardHeader
          icon={<Link2 />}
          title={t('members.pendingTitle')}
          description={t('members.pendingText')}
        />
        <CardContent>
          {pending.isPending ? (
            <Skeleton className="h-16" />
          ) : pending.isError ? (
            <ErrorState error={pending.error} onRetry={() => pending.refetch()} />
          ) : withTokens.length === 0 ? (
            <p className="text-sm text-muted">{t('members.pendingEmpty')}</p>
          ) : (
            <ul className="divide-y divide-border">
              {withTokens.map((invitation) => (
                <InvitationRow key={invitation.id} invitation={invitation} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function MembersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('members.title'));
  const permissions = useWorkspacePermissions();
  const user = useCurrentUser();
  const [showInactive, setShowInactive] = useState(false);
  const members = useWorkspaceMembers(showInactive);
  const canManage = permissions.has(WorkspacePermissions.Manage);

  return (
    <div className="space-y-6">
      <PageHeader icon={<Users />} title={t('members.title')} description={t('members.subtitle')} />

      {permissions.has(WorkspacePermissions.Invite) && <InvitationsCard />}

      <DepartmentsCard canManage={canManage} />

      <div className="space-y-3">
        <Checkbox
          checked={showInactive}
          onCheckedChange={setShowInactive}
          label={t('members.showInactive')}
        />
        {members.isPending ? (
          <Skeleton className="h-40" />
        ) : members.isError ? (
          <ErrorState error={members.error} onRetry={() => members.refetch()} />
        ) : (
          <ListCard>
            {members.data.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                canManage={canManage}
                isSelf={member.userId === user?.id}
              />
            ))}
          </ListCard>
        )}
        <p className="text-xs text-subtle">{t('members.rolesHint')}</p>
      </div>
    </div>
  );
}
