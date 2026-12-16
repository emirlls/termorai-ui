import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth/queries';
import { PlatformPermissions } from '@/shared/domain/permissions';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { Switch } from '@/shared/ui/Switch';
import { usePlatformSettings, useUpdatePlatformSettings } from '../queries';

/** Platform-wide switches; only an administrator with the manage permission can change them. */
export function PlatformSettingsCard() {
  const { t } = useTranslation();
  const settings = usePlatformSettings();
  const update = useUpdatePlatformSettings();
  const canManage = usePermissions().has(PlatformPermissions.Manage);

  return (
    <Card className="h-fit">
      <CardHeader icon={<SlidersHorizontal />} title={t('platform.settings.title')} />
      <CardContent>
        {settings.isPending ? (
          <Skeleton className="h-12" />
        ) : settings.isError ? (
          <ErrorState error={settings.error} onRetry={() => settings.refetch()} />
        ) : (
          <Switch
            checked={
              update.isPending
                ? (update.variables?.selfServiceWorkspaces ?? false)
                : settings.data.selfServiceWorkspaces
            }
            onCheckedChange={(checked) => update.mutate({ selfServiceWorkspaces: checked })}
            disabled={!canManage || update.isPending}
            label={t('platform.settings.selfService')}
            description={t('platform.settings.selfServiceText')}
          />
        )}
      </CardContent>
    </Card>
  );
}
