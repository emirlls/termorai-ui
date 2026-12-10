import { Activity, Cpu, Gauge, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';
import { AiOperation, countsByName, ProcessingRunStatus, ProcessingStage } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { useFailureReason } from '@/shared/localization/useFailureReason';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Segmented } from '@/shared/ui/Segmented';
import { StatTile } from '@/shared/ui/StatTile';
import { ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { USAGE_DAYS, useAiUsage, useModelProfile, useProcessingHealth } from '../queries';

function HealthSection() {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const health = useProcessingHealth();
  if (health.isPending) return <Skeleton className="h-48" />;
  if (health.isError) return <ErrorState error={health.error} onRetry={() => health.refetch()} />;
  const counts = countsByName(ProcessingRunStatus, health.data.counts);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[...counts].map(([status, count]) => (
          <StatTile
            key={status}
            label={t(`enums.ProcessingRunStatus.${enumName(ProcessingRunStatus, status)}`)}
            value={count}
            tone={
              status === ProcessingRunStatus.Failed && count > 0
                ? 'danger'
                : status === ProcessingRunStatus.CompletedWithWarnings && count > 0
                  ? 'warning'
                  : 'default'
            }
          />
        ))}
      </div>
      <Card>
        <CardHeader icon={<TriangleAlert />} title={t('administration.recentFailures')} />
        <CardContent>
          {health.data.recentFailures.length === 0 ? (
            <p className="text-sm text-muted">{t('administration.noFailures')}</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {health.data.recentFailures.map((failure) => (
                <li key={failure.runId} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <Link
                    to={paths.document(failure.documentId)}
                    className="font-medium text-primary hover:underline"
                  >
                    {t('administration.openDocument')}
                  </Link>
                  <Badge tone="outline">
                    {t(`enums.ProcessingStage.${enumName(ProcessingStage, failure.stage)}`)}
                  </Badge>
                  <span className="text-muted">
                    {failure.failureCode ? reason(failure.failureCode) : failure.warnings.join(', ')}
                  </span>
                  <span className="ml-auto text-xs text-subtle">{formatDateTime(failure.completedAt)}</span>
                  <span className="w-full font-mono text-[11px] text-subtle">{failure.correlationId}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ModelSection() {
  const { t } = useTranslation();
  const profile = useModelProfile();
  if (profile.isPending) return <Skeleton className="h-40" />;
  if (profile.isError) return <ErrorState error={profile.error} onRetry={() => profile.refetch()} />;
  const rows = [
    [t('administration.chatModel'), profile.data.chatModel],
    [t('administration.embeddingModel'), profile.data.embeddingModel],
    [t('administration.embeddingDimensions'), String(profile.data.embeddingDimensions)],
    [t('administration.pipelineVersion'), profile.data.pipelineVersion],
    [t('administration.schemaVersion'), profile.data.extractionSchemaVersion],
  ];
  return (
    <Card>
      <CardHeader
        icon={<Cpu />}
        title={t('administration.models')}
        actions={
          <Badge tone={profile.data.ready ? 'success' : 'danger'}>
            {profile.data.ready ? t('administration.ready') : t('administration.notReady')}
          </Badge>
        }
      />
      <CardContent>
        <dl className="space-y-1.5 text-sm">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b border-border/60 pb-1.5 last:border-0"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="font-mono text-xs">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function UsageSection() {
  const { t } = useTranslation();
  const [days, setDays] = useState<number>(USAGE_DAYS[0]);
  const usage = useAiUsage(days);
  return (
    <Card>
      <CardHeader
        icon={<Gauge />}
        title={t('administration.usage')}
        actions={
          <Segmented
            ariaLabel={t('administration.period')}
            value={days}
            onChange={setDays}
            options={USAGE_DAYS.map((value) => ({
              value,
              label: t('administration.days', { count: value }),
            }))}
          />
        }
      />
      <CardContent>
        {usage.isPending ? (
          <Skeleton className="h-32" />
        ) : usage.isError ? (
          <ErrorState error={usage.error} onRetry={() => usage.refetch()} />
        ) : usage.data.operations.length === 0 ? (
          <p className="text-sm text-muted">{t('administration.noUsage')}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th className="py-2 font-medium">{t('administration.operation')}</th>
                <th className="py-2 text-right font-medium">{t('administration.calls')}</th>
                <th className="py-2 text-right font-medium">{t('administration.failures')}</th>
                <th className="py-2 text-right font-medium">{t('administration.averageMs')}</th>
                <th className="py-2 text-right font-medium">{t('administration.maxMs')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {usage.data.operations.map((operation) => (
                <tr key={operation.operation}>
                  <td className="py-2">
                    {t(`enums.AiOperation.${enumName(AiOperation, operation.operation)}`)}
                  </td>
                  <td className="py-2 text-right tabular-nums">{operation.calls}</td>
                  <td className={`py-2 text-right tabular-nums ${operation.failures ? 'text-danger' : ''}`}>
                    {operation.failures}
                  </td>
                  <td className="py-2 text-right tabular-nums">
                    {Math.round(operation.averageDurationMilliseconds)}
                  </td>
                  <td className="py-2 text-right tabular-nums">{operation.maxDurationMilliseconds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}

/** Operational view for workspace admins: pipeline health, the AI service's models and its usage. */
export default function AdministrationPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('administration.title'));
  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Activity />}
        title={t('administration.title')}
        description={t('administration.subtitle')}
      />
      <HealthSection />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <ModelSection />
        <UsageSection />
      </div>
    </div>
  );
}
