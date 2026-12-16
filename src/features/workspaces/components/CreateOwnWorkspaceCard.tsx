import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { paths } from '@/shared/config/paths';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input } from '@/shared/ui/Form';
import { WORKSPACE_NAME_MAX } from '../model/limits';
import { useCreateOwnWorkspace } from '../queries';

/** Lets a user without a workspace open one for their company and start at once (the platform allows it). */
export function CreateOwnWorkspaceCard() {
  const { t } = useTranslation();
  const create = useCreateOwnWorkspace();
  const [name, setName] = useState('');
  const trimmed = name.trim();

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader icon={<Building2 />} title={t('onboarding.title')} description={t('onboarding.text')} />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (trimmed) create.mutate(trimmed);
          }}
        >
          <Field label={t('onboarding.company')} hint={t('onboarding.companyHint')}>
            <Input
              autoFocus
              value={name}
              maxLength={WORKSPACE_NAME_MAX}
              placeholder={t('onboarding.companyPlaceholder')}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!trimmed} loading={create.isPending}>
              {t('onboarding.create')}
            </Button>
            <ButtonLink to={paths.acceptInvitation} variant="ghost">
              {t('workspaces.haveInvitation')}
            </ButtonLink>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
