import { ScrollText } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { AuditAction } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { formatDateTime, fromDateTimeLocalInput } from '@/shared/lib/datetime';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Card } from '@/shared/ui/Card';
import { Combobox } from '@/shared/ui/Combobox';
import { Input } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { usePlatformAudit, usePlatformWorkspaces } from '../queries';

/** The page size cap of the API: enough workspaces for the filter of a single platform. */
const WORKSPACE_OPTIONS = 100;

/** What happened in every workspace, in one list; for the platform administrator. Document text is never shown. */
export default function PlatformAuditPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('platform.audit.title'));
  const workspaces = usePlatformWorkspaces({ maxResultCount: WORKSPACE_OPTIONS });
  const [workspaceId, setWorkspaceId] = useState('');
  const [action, setAction] = useState<AuditAction | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const entries = usePlatformAudit({
    workspaceId: workspaceId || undefined,
    action: action === '' ? undefined : action,
    from: fromDateTimeLocalInput(from),
    to: fromDateTimeLocalInput(to),
    ...pageRequest(page),
  });
  const reset = () => setPage(1);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<ScrollText />}
        title={t('platform.audit.title')}
        description={t('platform.audit.subtitle')}
      />
      <Toolbar>
        <Combobox
          aria-label={t('platform.audit.workspace')}
          className="w-auto min-w-52"
          value={workspaceId}
          onChange={(value) => {
            setWorkspaceId(value);
            reset();
          }}
          emptyLabel={t('platform.audit.allWorkspaces')}
          options={(workspaces.data?.items ?? []).map((workspace) => ({
            value: workspace.id,
            label: workspace.name,
          }))}
        />
        <Combobox
          aria-label={t('audit.action')}
          className="w-auto min-w-48"
          value={action === '' ? '' : String(action)}
          onChange={(value) => {
            setAction(value === '' ? '' : (Number(value) as AuditAction));
            reset();
          }}
          emptyLabel={t('audit.allActions')}
          options={enumValues(AuditAction).map((value) => ({
            value: String(value),
            label: t(`enums.AuditAction.${enumName(AuditAction, value)}`),
          }))}
        />
        <Input
          type="datetime-local"
          aria-label={t('audit.from')}
          className="w-auto"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            reset();
          }}
        />
        <Input
          type="datetime-local"
          aria-label={t('audit.to')}
          className="w-auto"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            reset();
          }}
        />
      </Toolbar>
      {entries.isPending ? (
        <Skeleton className="h-72" />
      ) : entries.isError ? (
        <ErrorState error={entries.error} onRetry={() => entries.refetch()} />
      ) : entries.data.items.length === 0 ? (
        <EmptyState icon={<ScrollText />} title={t('audit.empty')} />
      ) : (
        <>
          <Card className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{t('audit.when')}</th>
                  <th className="px-4 py-3 font-medium">{t('platform.audit.workspace')}</th>
                  <th className="px-4 py-3 font-medium">{t('audit.actor')}</th>
                  <th className="px-4 py-3 font-medium">{t('audit.action')}</th>
                  <th className="px-4 py-3 font-medium">{t('audit.details')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.data.items.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-muted">
                      {formatDateTime(entry.occurredAt)}
                    </td>
                    <td className="px-4 py-3">{entry.workspaceName || '–'}</td>
                    <td className="px-4 py-3">
                      <p>{entry.actorUserName ?? '–'}</p>
                      {entry.actorEmail && <p className="text-xs text-muted">{entry.actorEmail}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {t(`enums.AuditAction.${enumName(AuditAction, entry.action)}`)}
                    </td>
                    <td className="px-4 py-3 text-muted">{entry.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            totalCount={entries.data.totalCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
