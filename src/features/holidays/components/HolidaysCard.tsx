import { CalendarOff, Flag, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatCalendarDate } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { HOLIDAY_NAME_MAX, holidayYears } from '../limits';
import { useAddNationalHolidays, useCreateHoliday, useDeleteHoliday, useHolidays } from '../queries';

/**
 * The workspace's days off. Obligations kept to business days move off them; Turkey's fixed-date public holidays
 * are added with one click, religious holidays (whose dates change every year) by hand.
 */
export function HolidaysCard({ canManage }: { canManage: boolean }) {
  const { t } = useTranslation();
  const years = holidayYears(new Date().getFullYear());
  const [year, setYear] = useState(years[1]!);
  const holidays = useHolidays(year);
  const create = useCreateHoliday();
  const remove = useDeleteHoliday();
  const national = useAddNationalHolidays();
  const confirm = useConfirm();
  const [date, setDate] = useState('');
  const [name, setName] = useState('');
  const canAdd = date.length === 10 && name.trim().length > 0;

  return (
    <Card className="max-w-2xl">
      <CardHeader
        icon={<CalendarOff />}
        title={t('holidays.title')}
        description={t('holidays.subtitle')}
        actions={
          <Select
            aria-label={t('holidays.year')}
            className="w-auto"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </Select>
        }
      />
      <CardContent className="space-y-4">
        {holidays.isPending ? (
          <Skeleton className="h-24" />
        ) : holidays.isError ? (
          <ErrorState error={holidays.error} onRetry={() => holidays.refetch()} />
        ) : holidays.data.length === 0 ? (
          <p className="text-sm text-muted">{t('holidays.empty', { year })}</p>
        ) : (
          <ul className="divide-y divide-border">
            {holidays.data.map((holiday) => (
              <li key={holiday.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
                <span className="w-28 shrink-0 text-sm tabular-nums">{formatCalendarDate(holiday.date)}</span>
                <span className="min-w-0 flex-1 truncate text-sm">{holiday.name}</span>
                {canManage && (
                  <Button
                    variant="danger-ghost"
                    size="icon-sm"
                    aria-label={t('holidays.delete')}
                    loading={remove.isPending}
                    onClick={async () => {
                      const ok = await confirm({
                        title: t('holidays.deleteTitle'),
                        description: t('holidays.deleteText', { name: holiday.name }),
                        confirmLabel: t('holidays.delete'),
                        tone: 'danger',
                      });
                      if (ok) remove.mutate(holiday.id);
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}

        {canManage && (
          <div className="space-y-3 border-t border-border pt-4">
            <div className="grid gap-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
              <Field label={t('holidays.date')}>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
              <Field label={t('holidays.name')}>
                <Input
                  value={name}
                  maxLength={HOLIDAY_NAME_MAX}
                  placeholder={t('holidays.namePlaceholder')}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <Button
                disabled={!canAdd}
                loading={create.isPending}
                onClick={() =>
                  create.mutate(
                    { date, name: name.trim() },
                    {
                      onSuccess: () => {
                        setDate('');
                        setName('');
                      },
                    },
                  )
                }
              >
                <Plus /> {t('holidays.add')}
              </Button>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={national.isPending}
              onClick={() => national.mutate(year)}
            >
              <Flag /> {t('holidays.addNational', { year })}
            </Button>
            <p className="text-xs text-subtle">{t('holidays.hint')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
