import { AlertTriangle, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BusinessDayRule, ObligationChangeKind } from '@/shared/domain/enums';
import { formatCalendarDate, formatDate } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { useDecideObligationChange } from '../queries';
import type { Obligation, ObligationPendingChange } from '../types';
import { useObligationName } from '../useObligationName';

/**
 * The contract fields changed and call for another date, or no longer give the deadline. Nothing changes until
 * someone who manages obligations accepts; declining keeps the date and the same change is not asked again.
 */
export function PendingChangeNotice({
  obligation,
  change,
  canDecide,
}: {
  obligation: Obligation;
  change: ObligationPendingChange;
  canDecide: boolean;
}) {
  const { t } = useTranslation();
  const name = useObligationName();
  const decide = useDecideObligationChange();
  const confirm = useConfirm();
  const removal = change.kind === ObligationChangeKind.Remove;

  const accept = async () => {
    if (removal) {
      const ok = await confirm({
        title: t('obligations.change.removeTitle'),
        description: t('obligations.change.removeText', { name: name(obligation) }),
        confirmLabel: t('obligations.change.remove'),
        tone: 'danger',
      });
      if (!ok) return;
    }
    decide.mutate({ id: obligation.id, accept: true });
  };

  return (
    <div
      role="status"
      className="space-y-2 rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm"
    >
      <p className="flex gap-2 font-medium text-warning">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" />
        {t('obligations.change.title')}
      </p>
      <p>
        {removal
          ? t('obligations.change.removal')
          : t('obligations.change.reschedule', {
              from: formatCalendarDate(obligation.scheduledDate),
              to: formatCalendarDate(change.scheduledDate!),
            })}
      </p>
      {!removal && obligation.businessDayRule !== BusinessDayRule.None && (
        <p className="text-xs text-muted">{t('obligations.change.businessDays')}</p>
      )}
      <p className="text-xs text-muted">
        {t('obligations.change.detected', { date: formatDate(change.detectedAt) })}
        {!canDecide && ` ${t('obligations.change.askManager')}`}
      </p>
      {canDecide && (
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            size="sm"
            variant={removal ? 'danger' : 'primary'}
            loading={decide.isPending}
            onClick={accept}
          >
            <Check /> {removal ? t('obligations.change.remove') : t('obligations.change.accept')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={decide.isPending}
            onClick={() => decide.mutate({ id: obligation.id, accept: false })}
          >
            <X /> {t('obligations.change.keep')}
          </Button>
        </div>
      )}
    </div>
  );
}
