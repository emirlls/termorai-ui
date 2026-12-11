import { BarChart3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/shared/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { useObligationReport } from '../queries';

/** Obligations the user sees, counted by the department of their contract. */
export function ObligationReport({ onPick }: { onPick: (departmentId: string) => void }) {
  const { t } = useTranslation();
  const report = useObligationReport();

  if (report.isPending) return <Skeleton className="h-48" />;
  if (report.isError) return <ErrorState error={report.error} onRetry={() => report.refetch()} />;
  if (report.data.rows.length === 0)
    return (
      <EmptyState
        icon={<BarChart3 />}
        title={t('obligations.empty')}
        description={t('obligations.reportEmpty')}
      />
    );

  const columns = [
    { key: 'open', label: t('obligations.reportOpen') },
    { key: 'overdue', label: t('obligations.reportOverdue') },
    { key: 'dueSoon', label: t('obligations.reportDueSoon', { count: report.data.dueSoonDays }) },
    { key: 'completed', label: t('obligations.reportCompleted') },
  ] as const;

  return (
    <Card>
      <CardContent className="overflow-x-auto pt-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted">
              <th className="py-2 pr-4 font-medium">{t('departments.department')}</th>
              {columns.map((column) => (
                <th key={column.key} className="px-3 py-2 text-right font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {report.data.rows.map((row) => (
              <tr key={row.departmentId ?? 'none'}>
                <td className="py-2.5 pr-4">
                  {row.departmentId ? (
                    <button
                      type="button"
                      className="text-left font-medium text-primary hover:underline"
                      onClick={() => onPick(row.departmentId!)}
                    >
                      {row.departmentName ?? t('common.untitled')}
                    </button>
                  ) : (
                    <span className="text-muted">{t('departments.none')}</span>
                  )}
                </td>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={
                      column.key === 'overdue' && row.overdue > 0
                        ? 'px-3 py-2.5 text-right font-semibold text-danger tabular-nums'
                        : 'px-3 py-2.5 text-right tabular-nums'
                    }
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-subtle">{t('obligations.reportHint')}</p>
      </CardContent>
    </Card>
  );
}
