import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BusinessDayRule,
  ObligationAnchor,
  ObligationCategory,
  ObligationOffsetUnit,
  ObligationPriority,
  ObligationRecurrence,
  ObligationSource,
  ResponsibleParty,
} from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import {
  OBLIGATION_DESCRIPTION_MAX,
  OBLIGATION_TITLE_MAX,
  OFFSET_MAX,
  type OffsetDirection,
  REMINDER_DAYS,
  joinOffset,
  splitOffset,
  toDateOnly,
} from '../model/obligation';
import { useCreateObligation, useUpdateObligation } from '../queries';
import type { Obligation, ObligationClassification } from '../types';
import { useObligationName } from '../useObligationName';
import { AssigneeChecklist } from './AssigneeChecklist';
import { ClassificationFields } from './ClassificationFields';

export function BusinessDayRuleSelect({
  value,
  onChange,
}: {
  value: BusinessDayRule;
  onChange: (rule: BusinessDayRule) => void;
}) {
  const { t } = useTranslation();
  return (
    <Field label={t('obligations.businessDayRule')} hint={t('obligations.businessDayRuleHint')}>
      <Select value={value} onChange={(e) => onChange(Number(e.target.value) as BusinessDayRule)}>
        {enumValues(BusinessDayRule).map((rule) => (
          <option key={rule} value={rule}>
            {t(`enums.BusinessDayRule.${enumName(BusinessDayRule, rule)}`)}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/**
 * Adds a manual obligation to a document, or edits one. Its date is fixed or counted from a contract date ("10
 * business days before the end date"); either may be kept off weekends and holidays. A derived obligation follows
 * the contract fields, so only its description, reminder and business-day rule can be changed here.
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
  const create = useCreateObligation();
  const update = useUpdateObligation();
  const derived = obligation?.source === ObligationSource.Derived;
  const initialOffset = splitOffset(obligation?.offsetValue ?? -10);
  const [title, setTitle] = useState(obligation?.title ?? '');
  const [description, setDescription] = useState(obligation?.description ?? '');
  const [anchor, setAnchor] = useState<ObligationAnchor>(obligation?.anchor ?? ObligationAnchor.FixedDate);
  const [dueDate, setDueDate] = useState(obligation?.scheduledDate.slice(0, 10) ?? toDateOnly(new Date()));
  const [amount, setAmount] = useState(initialOffset.amount);
  const [direction, setDirection] = useState<OffsetDirection>(initialOffset.direction);
  const [unit, setUnit] = useState<ObligationOffsetUnit>(
    obligation?.offsetUnit ?? ObligationOffsetUnit.BusinessDays,
  );
  const [rule, setRule] = useState<BusinessDayRule>(obligation?.businessDayRule ?? BusinessDayRule.None);
  const [recurrence, setRecurrence] = useState<ObligationRecurrence>(
    obligation?.recurrence ?? ObligationRecurrence.None,
  );
  const [reminderDays, setReminderDays] = useState(obligation?.reminderDaysBefore ?? REMINDER_DAYS.default);
  const [assignees, setAssignees] = useState<string[]>([]);
  const [classification, setClassification] = useState<ObligationClassification>({
    category: obligation?.category ?? ObligationCategory.Other,
    priority: obligation?.priority ?? ObligationPriority.Medium,
    responsibleParty: obligation?.responsibleParty ?? ResponsibleParty.Unknown,
  });
  const relative = anchor !== ObligationAnchor.FixedDate;
  const pending = create.isPending || update.isPending;
  const validSchedule = relative
    ? Number.isInteger(amount) && amount >= 0 && amount <= OFFSET_MAX
    : dueDate.length === 10;
  const valid =
    (derived || (title.trim().length > 0 && validSchedule)) &&
    Number.isInteger(reminderDays) &&
    reminderDays >= REMINDER_DAYS.min &&
    reminderDays <= REMINDER_DAYS.max;

  const schedule = {
    anchor,
    dueDate: relative ? null : dueDate,
    offsetValue: relative ? joinOffset(amount, direction) : 0,
    offsetUnit: unit,
    businessDayRule: rule,
  };

  const submit = () => {
    const desc = description.trim() || null;
    const effectiveRecurrence = relative ? ObligationRecurrence.None : recurrence;
    if (obligation) {
      update.mutate(
        {
          id: obligation.id,
          input: derived
            ? {
                title: null,
                description: desc,
                recurrence: null,
                reminderDaysBefore: reminderDays,
                businessDayRule: rule,
                ...classification,
                anchor: null,
                dueDate: null,
                offsetValue: null,
                offsetUnit: null,
              }
            : {
                ...schedule,
                ...classification,
                title: title.trim(),
                description: desc,
                recurrence: effectiveRecurrence,
                reminderDaysBefore: reminderDays,
              },
        },
        { onSuccess: onClose },
      );
    } else {
      create.mutate(
        {
          ...schedule,
          ...classification,
          documentId,
          title: title.trim(),
          description: desc,
          recurrence: effectiveRecurrence,
          reminderDaysBefore: reminderDays,
          assigneeUserIds: assignees,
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
              <Field
                label={t('obligations.dateFrom')}
                hint={relative ? t('obligations.relativeHint') : undefined}
              >
                <Select
                  value={anchor}
                  onChange={(e) => setAnchor(Number(e.target.value) as ObligationAnchor)}
                >
                  {enumValues(ObligationAnchor).map((value) => (
                    <option key={value} value={value}>
                      {t(`enums.ObligationAnchor.${enumName(ObligationAnchor, value)}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              {relative ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label={t('obligations.offsetAmount')}>
                    <Input
                      type="number"
                      min={0}
                      max={OFFSET_MAX}
                      value={Number.isNaN(amount) ? '' : amount}
                      onChange={(e) => setAmount(e.target.valueAsNumber)}
                    />
                  </Field>
                  <Field label={t('obligations.offsetUnit')}>
                    <Select
                      value={unit}
                      onChange={(e) => setUnit(Number(e.target.value) as ObligationOffsetUnit)}
                    >
                      {enumValues(ObligationOffsetUnit).map((value) => (
                        <option key={value} value={value}>
                          {t(`enums.ObligationOffsetUnit.${enumName(ObligationOffsetUnit, value)}`)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('obligations.offsetDirection')}>
                    <Select
                      value={direction}
                      onChange={(e) => setDirection(e.target.value as OffsetDirection)}
                    >
                      <option value="before">{t('obligations.before')}</option>
                      <option value="after">{t('obligations.after')}</option>
                    </Select>
                  </Field>
                </div>
              ) : (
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
              )}
            </>
          )}
          <ClassificationFields value={classification} onChange={setClassification} />
          <div className="grid gap-4 sm:grid-cols-2">
            <BusinessDayRuleSelect value={rule} onChange={setRule} />
            <Field label={t('obligations.reminderDays')} hint={t('obligations.reminderDaysHint')}>
              <Input
                type="number"
                min={REMINDER_DAYS.min}
                max={REMINDER_DAYS.max}
                value={Number.isNaN(reminderDays) ? '' : reminderDays}
                onChange={(e) => setReminderDays(e.target.valueAsNumber)}
              />
            </Field>
          </div>
          {!obligation && (
            <Field label={t('obligations.assignees')} optional optionalLabel={t('common.optional')}>
              <AssigneeChecklist value={assignees} onChange={setAssignees} />
            </Field>
          )}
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
