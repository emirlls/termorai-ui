import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspaceMembers } from '@/features/workspaces/queries';
import { ObligationRecurrence, ObligationSource } from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import {
  OBLIGATION_DESCRIPTION_MAX,
  OBLIGATION_TITLE_MAX,
  REMINDER_DAYS,
  toDateOnly,
} from '../model/obligation';
import { useCreateObligation, useUpdateObligation } from '../queries';
import type { Obligation } from '../types';
import { useObligationName } from '../useObligationName';

/**
 * Adds a manual obligation to a document, or edits one. A derived obligation follows the contract fields, so only its
 * description and reminder can be changed here; its date changes when the field is corrected.
 */
export function ObligationFormDialog({
  documentId,
  obligation,
  onClose,
}: {
  documentId: string;
  obligation?: Obligation;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const name = useObligationName();
  const members = useWorkspaceMembers();
  const create = useCreateObligation();
  const update = useUpdateObligation();
  const derived = obligation?.source === ObligationSource.Derived;
  const [title, setTitle] = useState(obligation?.title ?? '');
  const [description, setDescription] = useState(obligation?.description ?? '');
  const [dueDate, setDueDate] = useState(obligation?.dueDate.slice(0, 10) ?? toDateOnly(new Date()));
  const [recurrence, setRecurrence] = useState<ObligationRecurrence>(
    obligation?.recurrence ?? ObligationRecurrence.None,
  );
  const [reminderDays, setReminderDays] = useState(obligation?.reminderDaysBefore ?? REMINDER_DAYS.default);
  const [assignee, setAssignee] = useState('');
  const pending = create.isPending || update.isPending;
  const valid =
    (derived || (title.trim().length > 0 && dueDate.length === 10)) &&
    Number.isInteger(reminderDays) &&
    reminderDays >= REMINDER_DAYS.min &&
    reminderDays <= REMINDER_DAYS.max;

  const submit = () => {
    const desc = description.trim() || null;
    if (obligation) {
      update.mutate(
        {
          id: obligation.id,
          input: derived
            ? {
                title: null,
                description: desc,
                dueDate: null,
                recurrence: null,
                reminderDaysBefore: reminderDays,
              }
            : {
                title: title.trim(),
                description: desc,
                dueDate,
                recurrence,
                reminderDaysBefore: reminderDays,
              },
        },
        { onSuccess: onClose },
      );
    } else {
      create.mutate(
        {
          documentId,
          title: title.trim(),
          description: desc,
          dueDate,
          recurrence,
          reminderDaysBefore: reminderDays,
          assigneeUserId: assignee || null,
        },
        { onSuccess: onClose },
      );
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent
        title={obligation ? t('obligations.editTitle') : t('obligations.addTitle')}
        description={derived ? t('obligations.derivedEditText') : t('obligations.addText')}
        dismissible={!pending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={pending}>
              {t('common.cancel')}
            </Button>
            <Button loading={pending} disabled={!valid} onClick={submit}>
              {obligation ? t('common.saveChanges') : t('obligations.add')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {derived ? (
            <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm font-medium">{name(obligation)}</p>
          ) : (
            <>
              <Field label={t('obligations.titleLabel')}>
                <Input
                  value={title}
                  maxLength={OBLIGATION_TITLE_MAX}
                  placeholder={t('obligations.titlePlaceholder')}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('obligations.dueDate')}>
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </Field>
                <Field label={t('obligations.recurrence')}>
                  <Select
                    value={recurrence}
                    onChange={(e) => setRecurrence(Number(e.target.value) as ObligationRecurrence)}
                  >
                    {enumValues(ObligationRecurrence).map((value) => (
                      <option key={value} value={value}>
                        {t(`enums.ObligationRecurrence.${enumName(ObligationRecurrence, value)}`)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('obligations.reminderDays')} hint={t('obligations.reminderDaysHint')}>
              <Input
                type="number"
                min={REMINDER_DAYS.min}
                max={REMINDER_DAYS.max}
                value={Number.isNaN(reminderDays) ? '' : reminderDays}
                onChange={(e) => setReminderDays(e.target.valueAsNumber)}
              />
            </Field>
            {!obligation && (
              <Field label={t('obligations.assignee')} optional optionalLabel={t('common.optional')}>
                <Select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                  <option value="">{t('obligations.ownerByDefault')}</option>
                  {members.data
                    ?.filter((member) => member.isActive)
                    .map((member) => (
                      <option key={member.userId} value={member.userId}>
                        {member.fullName || member.userName || member.email}
                      </option>
                    ))}
                </Select>
              </Field>
            )}
          </div>
          <Field label={t('obligations.description')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={3}
              maxLength={OBLIGATION_DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}
