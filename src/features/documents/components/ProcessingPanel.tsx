import type { ReactNode } from 'react';
import { AlertTriangle, Check, CircleDashed, RotateCcw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { ProcessingRunStatus, ProcessingStage, type DocumentStatus } from '@/shared/domain/enums';
import { DocumentPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { useFailureReason, useServerText } from '@/shared/localization/useFailureReason';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Spinner } from '@/shared/ui/Spinner';
import { isRetryable, pipelineStages, stageStates, type StageState } from '../model/status';
import { useRetryProcessing } from '../queries';
import type { ProcessingRun } from '../types';

const stateIcon: Record<StageState, ReactNode> = {
  done: <Check />,
  current: <Spinner className="size-3.5" />,
  failed: <X />,
  pending: <CircleDashed />,
};

const stateClass: Record<StageState, string> = {
  done: 'bg-success-soft text-success',
  current: 'bg-info-soft text-info',
  failed: 'bg-danger-soft text-danger',
  pending: 'bg-surface-3 text-subtle',
};

/**
 * Where the pipeline stands for the current version: the four stages, attempts, warnings and the failure reason,
 * with a retry for admins once it failed or finished only partly.
 */
export function ProcessingPanel({
  documentId,
  status,
  run,
}: {
  documentId: string;
  status: DocumentStatus;
  run: ProcessingRun | null;
}) {
  const { t } = useTranslation();
  const reason = useFailureReason();
  const serverText = useServerText();
  const retry = useRetryProcessing(documentId);

  if (!run) {
    return (
      <Card>
        <CardHeader title={t('processing.title')} description={t('processing.notStarted')} />
      </Card>
    );
  }

  const failed = run.status === ProcessingRunStatus.Failed;
  const stages = pipelineStages(run.indexOnly);
  const states = stageStates(run.stage, failed, stages);
  const waitingForRetry = !failed && run.attemptCount > 0 && run.status === ProcessingRunStatus.Pending;

  return (
    <Card>
      <CardHeader
        title={t('processing.title')}
        description={t(`enums.ProcessingRunStatus.${enumName(ProcessingRunStatus, run.status)}`)}
        actions={
          isRetryable(status) && (
            <Can permission={DocumentPermissions.Retry}>
              <Button variant="secondary" size="sm" loading={retry.isPending} onClick={() => retry.mutate()}>
                <RotateCcw /> {t('processing.retry')}
              </Button>
            </Can>
          )
        }
      />
      <CardContent className="space-y-5">
        {run.indexOnly && <p className="text-sm text-muted">{t('processing.indexOnly')}</p>}
        <ol className={cn('grid gap-2', run.indexOnly ? 'sm:grid-cols-2' : 'sm:grid-cols-4')}>
          {stages.map((stage, index) => (
            <li
              key={stage}
              className={cn(
                'flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm',
                states[index] === 'current' && 'border-info/40',
              )}
            >
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full [&_svg]:size-3.5',
                  stateClass[states[index]!],
                )}
              >
                {stateIcon[states[index]!]}
              </span>
              {t(`enums.ProcessingStage.${enumName(ProcessingStage, stage)}`)}
            </li>
          ))}
        </ol>

        {failed && (
          <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            {reason(run.failureCode)}
          </p>
        )}
        {waitingForRetry && (
          <p className="text-sm text-muted">
            {t('processing.retrying', { time: formatDateTime(run.nextAttemptAt) })}
          </p>
        )}

        {run.warnings.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium">{t('processing.warnings')}</p>
            <ul className="space-y-1">
              {run.warnings.map((code) => (
                <li key={code} className="flex items-start gap-2 text-sm text-warning">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  {serverText(`Warning:${code}`, code)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <details className="text-sm">
          <summary className="cursor-pointer text-muted">{t('processing.details')}</summary>
          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
            {(
              [
                ['processing.pipelineVersion', run.pipelineVersion],
                ['processing.parserVersion', run.parserVersion],
                ['processing.embeddingModel', run.embeddingModel],
                ['processing.extractionModel', run.extractionModel],
                ['processing.promptVersion', run.extractionPromptVersion],
                ['processing.schemaVersion', run.extractionSchemaVersion],
                ['processing.correlationId', run.correlationId],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-border/60 py-1">
                <dt className="text-muted">{t(label)}</dt>
                <dd className="truncate font-mono">{value ?? '–'}</dd>
              </div>
            ))}
          </dl>
          {run.attempts.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs">
              {run.attempts.map((attempt) => (
                <li key={`${attempt.stage}-${attempt.attempt}`} className="flex flex-wrap gap-x-3 text-muted">
                  <span className="font-medium text-foreground">
                    {t(`enums.ProcessingStage.${enumName(ProcessingStage, attempt.stage)}`)} #
                    {attempt.attempt}
                  </span>
                  <span>{formatDateTime(attempt.startedAt)}</span>
                  <span
                    className={
                      attempt.succeeded === false ? 'text-danger' : attempt.succeeded ? 'text-success' : ''
                    }
                  >
                    {attempt.succeeded == null
                      ? t('processing.attemptRunning')
                      : attempt.succeeded
                        ? t('processing.attemptSucceeded')
                        : reason(attempt.failureCode)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </details>
      </CardContent>
    </Card>
  );
}
