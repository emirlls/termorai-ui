import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BusinessDayRule,
  ObligationAnchor,
  ObligationOffsetUnit,
  ObligationRecurrence,
} from '@/shared/domain/enums';
import { enumName, enumValues } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import {
  OBLIGATION_DESCRIPTION_MAX,
  OBLIGATION_NOTE_MAX,
  OBLIGATION_TITLE_MAX,
  OFFSET_MAX,
  type OffsetDirection,
  REMINDER_DAYS,
  joinOffset,
  splitOffset,
} from '../model/obligation';
import { useApproveProposal, useDecideProposal, useUpdateProposal } from '../queries';
import type { ObligationClassification, ObligationProposal } from '../types';
import { AssigneeChecklist } from './AssigneeChecklist';
import { ClassificationFields } from './ClassificationFields';
import { BusinessDayRuleSelect } from './ObligationFormDialog';

const classificationOf = (proposal: ObligationProposal): ObligationClassification => ({
  category: proposal.category,
  priority: proposal.priority,
  responsibleParty: proposal.responsibleParty,
});

function RecurrenceSelect({
  value,
  onChange,
}: {
  value: ObligationRecurrence;
  onChange: (next: ObligationRecurrence) => void;
}) {
  const { t } = useTranslation();
  return (
    <Field label={t('obligations.recurrence')}>
      <Select value={value} onChange={(e) => onChange(Number(e.target.value) as ObligationRecurrence)}>
        {enumValues(ObligationRecurrence).map((recurrence) => (
          <option key={recurrence} value={recurrence}>
            {t(`enums.ObligationRecurrence.${enumName(ObligationRecurrence, recurrence)}`)}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/** A reviewer's corrections before anybody decides. */
export function EditProposalDialog({
  proposal,
  onClose,
}: {
  proposal: ObligationProposal;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const update = useUpdateProposal();
  const [title, setTitle] = useState(proposal.title);
  const [description, setDescription] = useState(proposal.description ?? '');
  const [classification, setClassification] = useState(classificationOf(proposal));
  const [recurrence, setRecurrence] = useState(proposal.recurrence);

  return (
    <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
      <DialogContent
        title={t('suggestions.editTitle')}
        description={t('suggestions.editText')}
        dismissible={!update.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={update.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={update.isPending}
              disabled={title.trim().length === 0}
              onClick={() =>
                update.mutate(
                  {
                    id: proposal.id,
                    input: {
                      ...classification,
                      title: title.trim(),
                      description: description.trim() || null,
                      recurrence,
                    },
                  },
                  { onSuccess: onClose },
                )
              }
            >
              {t('common.saveChanges')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label={t('obligations.titleLabel')}>
            <Input
              value={title}
              maxLength={OBLIGATION_TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <ClassificationFields value={classification} onChange={setClassification} />
          <RecurrenceSelect value={recurrence} onChange={setRecurrence} />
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

/** Rejects a suggestion, or flags it for a closer look (legal review, an unclear date or party). */
export function DecideProposalDialog({
  proposal,
  decision,
  onClose,
}: {
  proposal: ObligationProposal;
  decision: 'flag' | 'reject';
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const decide = useDecideProposal();
  const [note, setNote] = useState('');

  return (
    <Dialog open onOpenChange={(open) => !open && !decide.isPending && onClose()}>
      <DialogContent
        title={t(`suggestions.${decision}Title`)}
        description={t(`suggestions.${decision}Text`, { title: proposal.title })}
        dismissible={!decide.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={decide.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={decision === 'reject' ? 'danger' : 'primary'}
              loading={decide.isPending}
              onClick={() =>
                decide.mutate(
                  { id: proposal.id, decision, note: note.trim() || null },
                  { onSuccess: onClose },
                )
              }
            >
              {t(`suggestions.${decision}`)}
            </Button>
          </>
        }
      >
        <Field label={t('suggestions.note')} optional optionalLabel={t('common.optional')}>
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

type DateMode = 'fixed' | 'contract' | 'event';

const initialMode = (proposal: ObligationProposal): DateMode => {
  if (proposal.anchor !== null && proposal.anchor !== ObligationAnchor.FixedDate) return 'contract';
  if (proposal.referenceEvent !== null || (proposal.anchor === null && proposal.offsetValue !== null))
    return 'event';
  return 'fixed';
};

const contractAnchors = enumValues(ObligationAnchor).filter(
  (anchor) => anchor !== ObligationAnchor.FixedDate,
);

/**
 * Turns a suggestion into an obligation. The date is fixed (a recurring duty gets its first date), counted from a
 * contract date, or counted from an event such as delivery once its date is known: the AI never picks a date.
 */
export function ApproveProposalDialog({
  proposal,
  onClose,
}: {
  proposal: ObligationProposal;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const approve = useApproveProposal();
  const offset = splitOffset(proposal.offsetValue ?? 0);
  const [title, setTitle] = useState(proposal.title);
  const [description, setDescription] = useState(proposal.description ?? '');
  const [classification, setClassification] = useState(classificationOf(proposal));
  const [mode, setMode] = useState<DateMode>(initialMode(proposal));
  const [dueDate, setDueDate] = useState(proposal.fixedDate ?? '');
  const [eventDate, setEventDate] = useState('');
  const [anchor, setAnchor] = useState<ObligationAnchor>(
    proposal.anchor !== null && proposal.anchor !== ObligationAnchor.FixedDate
      ? proposal.anchor
      : ObligationAnchor.EndDate,
  );
  const [amount, setAmount] = useState(offset.amount);
  const [direction, setDirection] = useState<OffsetDirection>(offset.direction);
  const [unit, setUnit] = useState<ObligationOffsetUnit>(proposal.offsetUnit ?? ObligationOffsetUnit.Days);
  const [recurrence, setRecurrence] = useState(proposal.recurrence);
  const [rule, setRule] = useState<BusinessDayRule>(BusinessDayRule.None);
  const [reminderDays, setReminderDays] = useState<number>(REMINDER_DAYS.default);
  const [assignees, setAssignees] = useState<string[]>([]);

  const validOffset = mode === 'fixed' || (Number.isInteger(amount) && amount >= 0 && amount <= OFFSET_MAX);
  const validDate =
    mode === 'contract' || (mode === 'fixed' ? dueDate.length === 10 : eventDate.length === 10);
  const valid =
    title.trim().length > 0 &&
    validOffset &&
    validDate &&
    Number.isInteger(reminderDays) &&
    reminderDays >= REMINDER_DAYS.min &&
    reminderDays <= REMINDER_DAYS.max;

  const submit = () =>
    approve.mutate(
      {
        id: proposal.id,
        input: {
          ...classification,
          title: title.trim(),
          description: description.trim() || null,
          anchor: mode === 'contract' ? anchor : ObligationAnchor.FixedDate,
          dueDate: mode === 'fixed' ? dueDate : null,
          eventDate: mode === 'event' ? eventDate : null,
          offsetValue: mode === 'fixed' ? 0 : joinOffset(amount, direction),
          offsetUnit: unit,
          businessDayRule: rule,
          recurrence: mode === 'fixed' ? recurrence : ObligationRecurrence.None,
          reminderDaysBefore: reminderDays,
          assigneeUserIds: assignees,
        },
      },
      { onSuccess: onClose },
    );

  const offsetFields = (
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
        <Select value={unit} onChange={(e) => setUnit(Number(e.target.value) as ObligationOffsetUnit)}>
          {enumValues(ObligationOffsetUnit).map((value) => (
            <option key={value} value={value}>
              {t(`enums.ObligationOffsetUnit.${enumName(ObligationOffsetUnit, value)}`)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t('obligations.offsetDirection')}>
        <Select value={direction} onChange={(e) => setDirection(e.target.value as OffsetDirection)}>
          <option value="before">{t('obligations.before')}</option>
          <option value="after">{t('obligations.after')}</option>
        </Select>
      </Field>
    </div>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && !approve.isPending && onClose()}>
      <DialogContent
        title={t('suggestions.approveTitle')}
        description={t('suggestions.approveText')}
        dismissible={!approve.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={approve.isPending}>
              {t('common.cancel')}
            </Button>
            <Button loading={approve.isPending} disabled={!valid} onClick={submit}>
              {t('suggestions.approve')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label={t('obligations.titleLabel')}>
            <Input
              value={title}
              maxLength={OBLIGATION_TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <ClassificationFields value={classification} onChange={setClassification} />
          <Field
            label={t('suggestions.dateMode')}
            hint={proposal.ruleText ? `“${proposal.ruleText}”` : undefined}
          >
            <Select value={mode} onChange={(e) => setMode(e.target.value as DateMode)}>
              <option value="fixed">{t('suggestions.mode.fixed')}</option>
              <option value="contract">{t('suggestions.mode.contract')}</option>
              <option value="event">{t('suggestions.mode.event')}</option>
            </Select>
          </Field>
          {mode === 'fixed' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={t('obligations.dueDate')}
                hint={recurrence !== ObligationRecurrence.None ? t('suggestions.firstDateHint') : undefined}
              >
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </Field>
              <RecurrenceSelect value={recurrence} onChange={setRecurrence} />
            </div>
          )}
          {mode === 'contract' && (
            <>
              <Field label={t('obligations.dateFrom')}>
                <Select
                  value={anchor}
                  onChange={(e) => setAnchor(Number(e.target.value) as ObligationAnchor)}
                >
                  {contractAnchors.map((value) => (
                    <option key={value} value={value}>
                      {t(`enums.ObligationAnchor.${enumName(ObligationAnchor, value)}`)}
                    </option>
                  ))}
                </Select>
              </Field>
              {offsetFields}
            </>
          )}
          {mode === 'event' && (
            <>
              <Field
                label={
                  proposal.referenceEvent
                    ? t('suggestions.eventDateOf', { event: proposal.referenceEvent })
                    : t('suggestions.eventDate')
                }
                hint={t('suggestions.eventDateHint')}
              >
                <Input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
              </Field>
              {offsetFields}
            </>
          )}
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
          <Field label={t('obligations.assignees')} optional optionalLabel={t('common.optional')}>
            <AssigneeChecklist value={assignees} onChange={setAssignees} />
          </Field>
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
