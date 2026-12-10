import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { paths } from '@/shared/config/paths';
import { fromDateTimeLocalInput } from '@/shared/lib/datetime';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input } from '@/shared/ui/Form';
import { REVIEW_TITLE_MAX } from '../model/workflow';
import { useCreateReviewTask } from '../queries';
import { MemberSelect } from './MemberSelect';

/** Opens a review task on the document's current version. */
export function CreateReviewDialog({ documentId, onClose }: { documentId: string; onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateReviewTask();
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [due, setDue] = useState('');

  return (
    <Dialog open onOpenChange={(open) => !open && !create.isPending && onClose()}>
      <DialogContent
        title={t('reviews.createTitle')}
        description={t('reviews.createText')}
        dismissible={!create.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={create.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={!title.trim()}
              loading={create.isPending}
              onClick={() =>
                create.mutate(
                  {
                    documentId,
                    title: title.trim(),
                    assigneeUserId: assignee || null,
                    dueDate: fromDateTimeLocalInput(due),
                  },
                  { onSuccess: (detail) => navigate(paths.review(detail.task.id)) },
                )
              }
            >
              {t('reviews.create')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label={t('reviews.taskTitle')}>
            <Input value={title} maxLength={REVIEW_TITLE_MAX} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('reviews.assignee')}>
              <MemberSelect value={assignee} onChange={(e) => setAssignee(e.target.value)} />
            </Field>
            <Field label={t('reviews.dueDate')} optional optionalLabel={t('common.optional')}>
              <Input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
            </Field>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
