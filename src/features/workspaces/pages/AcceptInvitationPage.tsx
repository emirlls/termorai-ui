import { Building2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Field, Input } from '@/shared/ui/Form';
import { INVITATION_TOKEN } from '../model/limits';
import { useAcceptInvitation } from '../queries';

/** Joins a workspace from an invitation link; the token names the workspace and the account's email must match. */
export default function AcceptInvitationPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('join.title'));
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const accept = useAcceptInvitation();
  const trimmed = token.trim();
  const valid = INVITATION_TOKEN.test(trimmed);

  return (
    <div className="mx-auto max-w-lg py-6">
      <Card className="chart-grid overflow-hidden">
        <CardContent className="space-y-5 p-6 sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
            <Building2 className="size-6" />
          </span>
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-semibold">{t('join.title')}</h1>
            <p className="text-sm text-muted">{t('join.text')}</p>
          </div>
          <form
            className="space-y-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) accept.mutate(trimmed, { onSuccess: () => navigate(paths.home, { replace: true }) });
            }}
          >
            <Field
              label={t('join.token')}
              hint={t('join.tokenHint')}
              error={trimmed && !valid ? t('join.tokenInvalid') : undefined}
            >
              <Input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </Field>
            <Button type="submit" className="w-full" loading={accept.isPending} disabled={!valid}>
              {t('join.accept')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
