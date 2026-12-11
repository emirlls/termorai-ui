import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ObligationRecurrence, ObligationStatus } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Textarea } from '@/shared/ui/Form';
import { OBLIGATION_NOTE_MAX } from '../model/obligation';
import { useUpdateObligationStatus } from '../queries';
import type { Obligation } from '../types';

/** Completes or dismisses an obligation with an optional note (kept on the obligation and in the audit log). */
export function ObligationStatusDialog({
  obligation,
  status,
  onClose,
}: {
  obligation: Obligation;
  status: typeof ObligationStatus.Completed | typeof ObligationStatus.Dismissed;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const update = useUpdateObligationStatus();
  const [note, setNote] = useState('');
  const completing = status === ObligationStatus.Completed;
  const recurring = obligation.recurrence !== ObligationRecurrence.None;

  return (
    <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
      <DialogContent
        title={completing ? t('obligations.completeTitle') : t('obligations.dismissTitle')}
        description={
          completing
            ? recurring
              ? t('obligations.completeRecurringText')
              : t('obligations.completeText')
            : t('obligations.dismissText')
        }
        dismissible={!update.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={update.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={update.isPending}
              onClick={() =>
                update.mutate(
                  { id: obligation.id, status, note: note.trim() || null },
                  { onSuccess: onClose },
                )
              }
            >
              {completing ? t('obligations.complete') : t('obligations.dismiss')}
            </Button>
          </>
        }
      >
        <Field label={t('obligations.note')} optional optionalLabel={t('common.optional')}>
          <Textarea
            rows={3}
            maxLength={OBLIGATION_NOTE_MAX}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </DialogContent>
    </Dialog>
  );
}
