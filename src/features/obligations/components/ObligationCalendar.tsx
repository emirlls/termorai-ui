import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isSameMonth, isToday } from 'date-fns';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { MAX_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { cn } from '@/shared/lib/cn';
import { formatWithLocale } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { byDueDate, monthGrid, shiftMonth, toDateOnly, urgencyOf } from '../model/obligation';
import { useObligations } from '../queries';
import type { ObligationListInput } from '../types';
import { useObligationName } from '../useObligationName';

const DOT: Record<ReturnType<typeof urgencyOf>, string> = {
  closed: 'bg-surface-3 text-muted line-through',
  overdue: 'bg-danger-soft text-danger',
  soon: 'bg-warning-soft text-warning',
  later: 'bg-info-soft text-info',
};

/** A month of deadlines, Monday first; each entry opens the contract's obligations. */
export function ObligationCalendar({ filter }: { filter: Omit<ObligationListInput, 'dueFrom' | 'dueTo'> }) {
  const { t } = useTranslation();
  const name = useObligationName();
  const [month, setMonth] = useState(() => shiftMonth(new Date(), 0));
  const grid = monthGrid(month);
  const obligations = useObligations({
    ...filter,
    dueFrom: grid.from,
    dueTo: grid.to,
    maxResultCount: MAX_PAGE_SIZE,
  });
  const days = byDueDate(obligations.data?.items ?? []);
  const weekdays = grid.days.slice(0, 7);

  return (
    <Card>
      <CardContent className="space-y-4 pt-5">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('obligations.previousMonth')}
            onClick={() => setMonth(shiftMonth(month, -1))}
          >
            <ChevronLeft />
          </Button>
          <h2 className="min-w-40 text-center font-display text-lg font-semibold capitalize">
            {formatWithLocale(month, 'LLLL yyyy')}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('obligations.nextMonth')}
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="ml-auto"
            onClick={() => setMonth(shiftMonth(new Date(), 0))}
          >
            {t('obligations.thisMonth')}
          </Button>
        </div>

        {obligations.isPending ? (
          <Skeleton className="h-96" />
        ) : obligations.isError ? (
          <ErrorState error={obligations.error} onRetry={() => obligations.refetch()} />
        ) : (
          <div className="overflow-x-auto">
            <div className="grid min-w-[44rem] grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
              {weekdays.map((day) => (
                <div
                  key={day.toISOString()}
                  className="bg-surface-2 px-2 py-1.5 text-xs font-medium text-muted capitalize"
                >
                  {formatWithLocale(day, 'EEE')}
                </div>
              ))}
              {grid.days.map((day) => {
                const items = days.get(toDateOnly(day)) ?? [];
                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      'min-h-24 space-y-1 bg-surface p-1.5',
                      !isSameMonth(day, month) && 'bg-surface-2/60',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-grid size-6 place-items-center rounded-full text-xs tabular-nums',
                        !isSameMonth(day, month) && 'text-subtle',
                        isToday(day) && 'bg-primary font-semibold text-primary-foreground',
                      )}
                    >
                      {day.getDate()}
                    </span>
                    {items.map((obligation) => (
                      <Link
                        key={obligation.id}
                        to={paths.document(obligation.documentId, 'obligations')}
                        title={`${name(obligation)} · ${obligation.documentTitle ?? ''}`}
                        className={cn(
                          'block truncate rounded-md px-1.5 py-0.5 text-xs font-medium hover:opacity-80',
                          DOT[urgencyOf(obligation)],
                        )}
                      >
                        {name(obligation)}
                        <span className="block truncate font-normal opacity-80">
                          {obligation.documentTitle}
                        </span>
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
