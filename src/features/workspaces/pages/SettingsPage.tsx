import { zodResolver } from '@hookform/resolvers/zod';
import { Settings2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { HolidaysCard } from '@/features/holidays/components/HolidaysCard';
import { WorkspacePermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input } from '@/shared/ui/Form';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { RETENTION_DAYS, UPLOAD_SIZE_MB } from '../model/limits';
import { useUpdateWorkspaceSettings, useWorkspaceSettings } from '../queries';

/** Upload size and how long archived documents are kept; readable by every member, editable by admins. */
export default function SettingsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('settings.title'));
  const settings = useWorkspaceSettings();
  const update = useUpdateWorkspaceSettings();
  const canManage = useWorkspacePermissions().has(WorkspacePermissions.Manage);
  const hardMax = settings.data?.hardMaxUploadSizeInMegabytes ?? UPLOAD_SIZE_MB.max;

  const schema = useMemo(
    () =>
      z.object({
        maxUploadSizeInMegabytes: z
          .number(t('validation.required'))
          .int()
          .min(UPLOAD_SIZE_MB.min, t('settings.range', { min: UPLOAD_SIZE_MB.min, max: hardMax }))
          .max(hardMax, t('settings.range', { min: UPLOAD_SIZE_MB.min, max: hardMax })),
        archivedRetentionDays: z
          .number(t('validation.required'))
          .int()
          .min(RETENTION_DAYS.min, t('settings.range', RETENTION_DAYS))
          .max(RETENTION_DAYS.max, t('settings.range', RETENTION_DAYS)),
      }),
    [t, hardMax],
  );
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (settings.data)
      reset({
        maxUploadSizeInMegabytes: settings.data.maxUploadSizeInMegabytes,
        archivedRetentionDays: settings.data.archivedRetentionDays,
      });
  }, [settings.data, reset]);

  return (
    <div className="space-y-6">
      <PageHeader icon={<Settings2 />} title={t('settings.title')} description={t('settings.subtitle')} />
      {settings.isPending ? (
        <Skeleton className="h-64 max-w-2xl" />
      ) : settings.isError ? (
        <ErrorState error={settings.error} onRetry={() => settings.refetch()} />
      ) : (
        <Card className="max-w-2xl">
          <CardHeader title={t('settings.documentsTitle')} description={t('settings.documentsText')} />
          <CardContent>
            <form noValidate className="space-y-5" onSubmit={handleSubmit((values) => update.mutate(values))}>
              <fieldset disabled={!canManage} className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={t('settings.maxUpload')}
                  hint={t('settings.maxUploadHint', { max: hardMax })}
                  error={errors.maxUploadSizeInMegabytes?.message}
                >
                  <Input
                    type="number"
                    inputMode="numeric"
                    {...register('maxUploadSizeInMegabytes', { valueAsNumber: true })}
                  />
                </Field>
                <Field
                  label={t('settings.retention')}
                  hint={t('settings.retentionHint')}
                  error={errors.archivedRetentionDays?.message}
                >
                  <Input
                    type="number"
                    inputMode="numeric"
                    {...register('archivedRetentionDays', { valueAsNumber: true })}
                  />
                </Field>
              </fieldset>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                {t('settings.formats')}
                {settings.data.supportedExtensions.map((extension) => (
                  <Badge key={extension} tone="outline">
                    {extension}
                  </Badge>
                ))}
              </div>
              {canManage ? (
                <Button type="submit" loading={update.isPending} disabled={!isDirty}>
                  {t('common.saveChanges')}
                </Button>
              ) : (
                <p className="text-xs text-subtle">{t('settings.readOnly')}</p>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      <HolidaysCard canManage={canManage} />
    </div>
  );
}
