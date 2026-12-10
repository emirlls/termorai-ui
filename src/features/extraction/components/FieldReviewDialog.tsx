import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FieldReviewAction } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { FIELD_NOTE_MAX, FIELD_VALUE_MAX } from '../model/fields';
import { useReviewField } from '../queries';
import type { ExtractedField } from '../types';

/** Confirms, corrects or rejects one AI value; the human value then wins and the risk rules run again. */
export function FieldReviewDialog({
  documentId,
  field,
  label,
  onClose,
}: {
  documentId: string;
  field: ExtractedField;
  label: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const review = useReviewField(documentId);
  const [action, setAction] = useState<FieldReviewAction>(
    field.aiValue ? FieldReviewAction.Confirm : FieldReviewAction.Correct,
  );
  const [value, setValue] = useState(field.humanValue ?? field.aiValue ?? '');
  const [note, setNote] = useState(field.reviewNote ?? '');
  const valueMissing = action === FieldReviewAction.Correct && !value.trim();

  return (
    <Dialog open onOpenChange={(open) => !open && !review.isPending && onClose()}>
      <DialogContent
        title={t('fields.reviewTitle', { field: label })}
        description={t('fields.reviewText')}
        dismissible={!review.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={review.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={action === FieldReviewAction.Reject ? 'danger' : 'primary'}
              disabled={valueMissing}
              loading={review.isPending}
              onClick={() =>
                review.mutate(
                  {
                    fieldId: field.id,
                    input: {
                      action,
                      value: action === FieldReviewAction.Correct ? value.trim() : null,
                      note: note.trim() || null,
                    },
                  },
                  { onSuccess: onClose },
                )
              }
            >
              {t(
                `fields.actions.${action === FieldReviewAction.Confirm ? 'confirm' : action === FieldReviewAction.Correct ? 'correct' : 'reject'}`,
              )}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-2 px-3 py-2 text-sm">
            <p className="text-xs text-muted">{t('fields.aiValue')}</p>
            <p className="font-medium whitespace-pre-wrap">{field.aiValue ?? t('fields.noValue')}</p>
          </div>
          <Segmented
            ariaLabel={t('fields.action')}
            value={action}
            onChange={setAction}
            options={[
              ...(field.aiValue
                ? [{ value: FieldReviewAction.Confirm, label: t('fields.actions.confirm') }]
                : []),
              { value: FieldReviewAction.Correct, label: t('fields.actions.correct') },
              { value: FieldReviewAction.Reject, label: t('fields.actions.reject') },
            ]}
          />
          {action === FieldReviewAction.Correct && (
            <Field
              label={t('fields.correctValue')}
              error={valueMissing ? t('validation.required') : undefined}
            >
              <Textarea
                rows={3}
                maxLength={FIELD_VALUE_MAX}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </Field>
          )}
          <Field label={t('fields.note')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={2}
              maxLength={FIELD_NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}
