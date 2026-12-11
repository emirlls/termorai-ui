import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  FileText,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useWorkspacePermissions } from '@/features/auth/queries';
import { DocumentStatusBadge } from '@/features/documents/components/DocumentStatusBadge';
import { useFieldLabel } from '@/features/extraction/useFieldLabel';
import { urgencyOf, urgencyTone } from '@/features/obligations/model/obligation';
import { useObligationName } from '@/features/obligations/useObligationName';
import { SeverityBadge } from '@/features/risks/components/SeverityBadge';
import { useCurrentWorkspace } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { countsByName, DocumentStatus, RiskSeverity } from '@/shared/domain/enums';
import { ObligationPermissions, ReviewPermissions, RiskPermissions } from '@/shared/domain/permissions';
import { cn } from '@/shared/lib/cn';
import { formatCalendarDate } from '@/shared/lib/datetime';
import { Badge } from '@/shared/ui/Badge';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { StatTile } from '@/shared/ui/StatTile';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { useDashboard } from '../queries';

/** The workspace at a glance: documents by status, open findings, dates coming up and the user's reviews. */
export function WorkspaceDashboard() {
  const { t } = useTranslation();
  const { membership } = useCurrentWorkspace();
  const permissions = useWorkspacePermissions();
  const dashboard = useDashboard();
  const fieldLabel = useFieldLabel();
  const obligationName = useObligationName();

  const header = (
    <PageHeader
      hero
      eyebrow={membership?.workspaceName}
      title={t('dashboard.title')}
      description={t('dashboard.subtitle')}
    />
  );

  if (dashboard.isPending)
    return (
      <div className="space-y-6">
        {header}
        <Skeleton className="h-72" />
      </div>
    );
  if (dashboard.isError) return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />;

  const data = dashboard.data;
  const byStatus = countsByName(DocumentStatus, data.documentsByStatus);
  const bySeverity = countsByName(RiskSeverity, data.openFindingsBySeverity);
  const openFindings = [...bySeverity.values()].reduce((sum, count) => sum + count, 0);
  const needsAttention =
    (byStatus.get(DocumentStatus.Failed) ?? 0) + (byStatus.get(DocumentStatus.PartiallyReady) ?? 0);

  return (
    <div className="space-y-6">
      {header}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={<FileText />} label={t('dashboard.documents')} value={data.totalDocuments} />
        <StatTile
          icon={<ShieldAlert />}
          label={t('dashboard.openFindings')}
          value={openFindings}
          tone={
            (bySeverity.get(RiskSeverity.Critical) ?? 0) + (bySeverity.get(RiskSeverity.High) ?? 0) > 0
              ? 'danger'
              : 'default'
          }
        />
        <StatTile icon={<ClipboardCheck />} label={t('dashboard.myReviews')} value={data.myOpenReviewTasks} />
        <StatTile
          icon={<CalendarClock />}
          label={t('dashboard.needsAttention')}
          value={needsAttention}
          tone={needsAttention > 0 ? 'warning' : 'default'}
          hint={t('dashboard.needsAttentionHint')}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {permissions.has(ObligationPermissions.Default) && (
            <Card>
              <CardHeader
                icon={<CalendarCheck />}
                title={t('dashboard.obligations')}
                description={t('dashboard.obligationsText')}
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    {data.pendingObligationChanges > 0 && (
                      <Link to={paths.obligationChanges}>
                        <Badge tone="warning">
                          <AlertTriangle />{' '}
                          {t('dashboard.pendingChanges', { count: data.pendingObligationChanges })}
                        </Badge>
                      </Link>
                    )}
                    {data.pendingObligationSuggestions > 0 && (
                      <Link to={paths.suggestions}>
                        <Badge tone="primary">
                          <Sparkles />{' '}
                          {t('dashboard.pendingSuggestions', { count: data.pendingObligationSuggestions })}
                        </Badge>
                      </Link>
                    )}
                    {data.overdueObligations > 0 && (
                      <Badge tone="danger">
                        {t('dashboard.overdueObligations', { count: data.overdueObligations })}
                      </Badge>
                    )}
                  </div>
                }
              />
              <CardContent>
                {data.upcomingObligations.length === 0 ? (
                  <p className="text-sm text-muted">{t('dashboard.noObligations')}</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.upcomingObligations.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <Badge tone={urgencyTone(urgencyOf(item))} className="tabular-nums">
                          {item.daysLeft === 0
                            ? t('obligations.dueToday')
                            : t('dashboard.daysLeft', { count: item.daysLeft })}
                        </Badge>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={paths.document(item.documentId, 'obligations')}
                            className="block truncate font-medium hover:text-primary"
                          >
                            {obligationName(item)}
                          </Link>
                          <p className="truncate text-xs text-muted">
                            {item.documentTitle} · {formatCalendarDate(item.dueDate)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  to={paths.obligations}
                  className="mt-3 inline-block text-sm text-primary hover:underline"
                >
                  {t('dashboard.allObligations')}
                </Link>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader
              icon={<CalendarClock />}
              title={t('dashboard.upcoming')}
              description={t('dashboard.upcomingText')}
            />
            <CardContent>
              {data.upcomingExpirations.length === 0 ? (
                <p className="text-sm text-muted">{t('dashboard.noUpcoming')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {data.upcomingExpirations.map((item) => (
                    <li
                      key={`${item.documentId}-${item.fieldKey}`}
                      className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span
                        className={cn(
                          'grid size-12 shrink-0 place-items-center rounded-xl text-center text-xs leading-tight font-semibold',
                          item.daysLeft <= 30 ? 'bg-danger-soft text-danger' : 'bg-warning-soft text-warning',
                        )}
                      >
                        {t('dashboard.daysLeft', { count: item.daysLeft })}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={paths.document(item.documentId, 'fields')}
                          className="block truncate font-medium hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="text-xs text-muted">
                          {fieldLabel(item.fieldKey)} · {formatCalendarDate(item.date)}
                        </p>
                      </div>
                      {item.isHumanVerified ? (
                        <span className="flex items-center gap-1 text-xs text-success">
                          <UserCheck className="size-3.5" /> {t('dashboard.verified')}
                        </span>
                      ) : (
                        <span className="text-xs text-warning">{t('dashboard.unverified')}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t('dashboard.byStatus')} />
            <CardContent>
              {data.totalDocuments === 0 ? (
                <EmptyState icon={<FileText />} title={t('dashboard.noDocuments')} className="py-8" />
              ) : (
                <ul className="space-y-2">
                  {[...byStatus]
                    .filter(([, count]) => count > 0)
                    .map(([status, count]) => (
                      <li key={status} className="flex items-center justify-between gap-3 text-sm">
                        <DocumentStatusBadge status={status} />
                        <span className="font-semibold tabular-nums">{count}</span>
                      </li>
                    ))}
                </ul>
              )}
            </CardContent>
          </Card>
          {permissions.has(RiskPermissions.Default) && (
            <Card>
              <CardHeader title={t('dashboard.findingsBySeverity')} />
              <CardContent>
                {openFindings === 0 ? (
                  <p className="text-sm text-muted">{t('dashboard.noFindings')}</p>
                ) : (
                  <ul className="space-y-2">
                    {[...bySeverity]
                      .reverse()
                      .filter(([, count]) => count > 0)
                      .map(([severity, count]) => (
                        <li key={severity} className="flex items-center justify-between gap-3 text-sm">
                          <SeverityBadge severity={severity} />
                          <span className="font-semibold tabular-nums">{count}</span>
                        </li>
                      ))}
                  </ul>
                )}
                <Link to={paths.findings} className="mt-3 inline-block text-sm text-primary hover:underline">
                  {t('dashboard.allFindings')}
                </Link>
              </CardContent>
            </Card>
          )}
          {permissions.has(ReviewPermissions.Default) && data.myOpenReviewTasks > 0 && (
            <Link to={paths.reviews} className="block text-sm text-primary hover:underline">
              {t('dashboard.openReviews', { count: data.myOpenReviewTasks })}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
