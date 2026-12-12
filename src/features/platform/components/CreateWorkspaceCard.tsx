import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InvitationMailStatus } from '@/features/workspaces/components/InvitationMailStatus';
import { invitationLink } from '@/features/workspaces/model/invitationLink';
import { EMAIL_MAX, INVITATION_VALIDITY } from '@/features/workspaces/model/limits';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { CopyField } from '@/shared/ui/CopyField';
import { Field, Input } from '@/shared/ui/Form';
import { useCreatePlatformWorkspace } from '../queries';
import type { PlatformWorkspaceCreated } from '../types';

/** WorkspaceConstants.NameMaxLength. */
const NAME_MAX = 64;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Creates a workspace and its first admin's invitation. The API sends no email: the link is shown once here and
 * must be passed to the admin, who signs in (or registers) with that address and opens it.
 */
export function CreateWorkspaceCard() {
  const { t } = useTranslation();
  const create = useCreatePlatformWorkspace();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [created, setCreated] = useState<PlatformWorkspaceCreated | null>(null);
  const emailValid = EMAIL_PATTERN.test(email.trim());

  return (
    <Card className="h-fit">
      <CardHeader
        icon={<Building2 />}
        title={t('platform.createTitle')}
        description={t('platform.createText')}
      />
      <CardContent className="space-y-4">
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !emailValid) return;
            create.mutate(
              { name: name.trim(), adminEmail: email.trim(), validityHours: INVITATION_VALIDITY.default },
              {
                onSuccess: (result) => {
                  setCreated(result);
                  setName('');
                  setEmail('');
                },
              },
            );
          }}
        >
          <Field label={t('platform.name')}>
            <Input value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field
            label={t('platform.adminEmail')}
            error={email && !emailValid ? t('validation.email') : undefined}
          >
            <Input
              type="email"
              autoComplete="off"
              value={email}
              maxLength={EMAIL_MAX}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={!name.trim() || !emailValid} loading={create.isPending}>
            {t('platform.create')}
          </Button>
        </form>
        {created?.adminInvitation.token && (
          <div className="space-y-2 rounded-xl border border-success/30 bg-success-soft p-3">
            <p className="text-sm font-medium">
              {t('platform.createdFor', { name: created.workspace.name })}
            </p>
            <InvitationMailStatus invitation={created.adminInvitation} />
            <CopyField
              value={invitationLink(window.location.origin, created.adminInvitation.token)}
              label={t('members.link')}
            />
            <p className="text-xs text-muted">{t('platform.linkOnce')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
