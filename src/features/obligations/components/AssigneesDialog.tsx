import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { useAssignObligation } from '../queries';
import type { Obligation } from '../types';
import { AssigneeChecklist } from './AssigneeChecklist';

/** Changes who is responsible; a department manager only picks among their department's members. */
export function AssigneesDialog({
  obligation,
  departmentId,
  onClose,
}: {
  obligation: Obligation;
  departmentId?: string | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const assign = useAssignObligation();
  const [assignees, setAssignees] = useState(obligation.assigneeUserIds);

  return (
    <Dialog open onOpenChange={(open) => !open && !assign.isPending && onClose()}>
      <DialogContent
        title={t('obligations.assigneesTitle')}
        description={t('obligations.assigneesText')}
        dismissible={!assign.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={assign.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={assign.isPending}
              onClick={() =>
                assign.mutate({ id: obligation.id, assigneeUserIds: assignees }, { onSuccess: onClose })
              }
            >
              {t('common.saveChanges')}
            </Button>
          </>
        }
      >
        <AssigneeChecklist value={assignees} onChange={setAssignees} departmentId={departmentId} />
      </DialogContent>
    </Dialog>
  );
}
