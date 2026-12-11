import { CalendarCheck, CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { DepartmentSelect } from '@/features/departments/components/DepartmentSelect';
import { useDepartments } from '@/features/departments/queries';
import { DEFAULT_PAGE_SIZE, pageRequest } from '@/shared/api/types';
import { ObligationStatus } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Select } from '@/shared/ui/Form';
import { Pagination } from '@/shared/ui/Pagination';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { Toolbar } from '@/shared/ui/Toolbar';
import { ObligationCalendar } from '../components/ObligationCalendar';
import { ObligationCard } from '../components/ObligationCard';
import { ObligationReport } from '../components/ObligationReport';
import { useObligations } from '../queries';
import type { ObligationListInput } from '../types';

type View = 'list' | 'calendar' | 'report';
/** `changes`: obligations whose contract fields changed and wait for a decision (`?filter=changes`). */
type StatusFilter = ObligationStatus | '' | 'overdue' | 'changes';
const isSpecial = (value: string): value is '' | 'overdue' | 'changes' =>
  value === '' || value === 'overdue' || value === 'changes';

/** Contract deadlines across the documents the user may read: a list, soonest first, or a month calendar. */
export default function ObligationsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('obligations.title'));
  const [view, setView] = useState<View>('list');
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState<StatusFilter>(
    searchParams.get('filter') === 'changes' ? 'changes' : ObligationStatus.Open,
  );
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const hasDepartments = (useDepartments().data?.length ?? 0) > 0;
  const filter: ObligationListInput = {
    status: typeof status === 'number' ? status : undefined,
    overdueOnly: status === 'overdue' || undefined,
    pendingChangeOnly: status === 'changes' || undefined,
    assignedToMe,
    departmentId: departmentId ?? undefined,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<CalendarCheck />}
        title={t('obligations.title')}
        description={t('obligations.subtitle')}
      />
      <Toolbar>
        <Segmented
          ariaLabel={t('obligations.view')}
          value={view}
          onChange={setView}
          options={[
            { value: 'list', label: t('obligations.listView') },
            { value: 'calendar', label: t('obligations.calendarView') },
            { value: 'report', label: t('obligations.reportView') },
          ]}
        />
        {view !== 'report' && hasDepartments && (
          <DepartmentSelect
            value={departmentId}
            emptyLabel={t('departments.all')}
            onChange={(next) => {
              setDepartmentId(next);
              setPage(1);
            }}
          />
        )}
        {view !== 'report' && (
          <>
            <Select
              aria-label={t('obligations.status')}
              className="w-auto"
              value={status}
              onChange={(e) => {
                const value = e.target.value;
                setStatus(isSpecial(value) ? value : (Number(value) as ObligationStatus));
                setPage(1);
                if (searchParams.has('filter')) setSearchParams({}, { replace: true });
              }}
            >
              <option value="">{t('obligations.allStatuses')}</option>
              <option value="overdue">{t('obligations.overdueOnly')}</option>
              <option value="changes">{t('obligations.change.only')}</option>
              {enumValues(ObligationStatus).map((value) => (
                <option key={value} value={value}>
                  {t(`enums.ObligationStatus.${enumName(ObligationStatus, value)}`)}
                </option>
              ))}
            </Select>
            <Checkbox
              checked={assignedToMe}
              onCheckedChange={(checked) => {
                setAssignedToMe(checked);
                setPage(1);
              }}
              label={t('obligations.assignedToMe')}
            />
          </>
        )}
      </Toolbar>

      {view === 'report' ? (
        <ObligationReport
          onPick={(next) => {
            setDepartmentId(next);
            setPage(1);
            setView('list');
          }}
        />
      ) : view === 'calendar' ? (
        <ObligationCalendar filter={filter} />
      ) : (
        <ObligationList filter={filter} page={page} onPageChange={setPage} />
      )}
    </div>
  );
}

function ObligationList({
  filter,
  page,
  onPageChange,
}: {
  filter: ObligationListInput;
  page: number;
  onPageChange: (page: number) => void;
}) {
  const { t } = useTranslation();
  const obligations = useObligations({ ...filter, ...pageRequest(page) });

  if (obligations.isPending) return <Skeleton className="h-72" />;
  if (obligations.isError)
    return <ErrorState error={obligations.error} onRetry={() => obligations.refetch()} />;
  if (obligations.data.items.length === 0)
    return (
      <EmptyState
        icon={<CalendarDays />}
        title={t('obligations.empty')}
        description={t('obligations.emptyText')}
      />
    );

  return (
    <div className="space-y-4">
      {obligations.data.items.map((obligation) => (
        <ObligationCard key={obligation.id} obligation={obligation} showDocument />
      ))}
      <Pagination
        page={page}
        pageSize={DEFAULT_PAGE_SIZE}
        totalCount={obligations.data.totalCount}
        onPageChange={onPageChange}
      />
    </div>
  );
}
