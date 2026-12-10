import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RiskFindingStatus } from '@/shared/domain/enums';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { FINDING_COMMENT_MAX, FINDING_STATUSES } from '../model/risk';
import { useUpdateFindingStatus } from '../queries';
import type { RiskFinding } from '../types';

/** Moves a finding to a new status with an optional comment (kept on the finding and in the audit log). */
export function FindingStatusDialog({ finding, onClose }: { finding: RiskFinding; onClose: () => void }) {
  const { t } = useTranslation();
  const update = useUpdateFindingStatus();
  const [status, setStatus] = useState<RiskFindingStatus>(finding.status);
  const [comment, setComment] = useState(finding.comment ?? '');

  return (
    <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
      <DialogContent
        title={t('findings.statusTitle')}
        description={t('findings.statusText')}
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
                  { id: finding.id, status, comment: comment.trim() || null },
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
          <Field label={t('findings.status')}>
            <Select value={status} onChange={(e) => setStatus(Number(e.target.value) as RiskFindingStatus)}>
              {FINDING_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {t(`enums.RiskFindingStatus.${enumName(RiskFindingStatus, value)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('findings.comment')} optional optionalLabel={t('common.optional')}>
            <Textarea
              rows={3}
              maxLength={FINDING_COMMENT_MAX}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}
