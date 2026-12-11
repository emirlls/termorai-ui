import { Download, Paperclip, Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, useWorkspacePermissions } from '@/features/auth/queries';
import { useTenantId } from '@/features/workspaces/queries';
import { ObligationPermissions } from '@/shared/domain/permissions';
import { formatDate } from '@/shared/lib/datetime';
import { saveBlob } from '@/shared/lib/download';
import { formatFileSize } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { obligationApi } from '../api';
import { EVIDENCE_ACCEPT } from '../model/obligation';
import { useAddEvidence, useRemoveEvidence } from '../queries';
import type { Obligation } from '../types';

/** Files showing the obligation was met; whoever completes obligations adds them, the uploader or a manager removes them. */
export function EvidenceList({ obligation }: { obligation: Obligation }) {
  const { t } = useTranslation();
  const tenantId = useTenantId();
  const userId = useCurrentUser()?.id;
  const permissions = useWorkspacePermissions();
  const canAdd = permissions.has(ObligationPermissions.Complete);
  const canManage = permissions.has(ObligationPermissions.Manage);
  const add = useAddEvidence();
  const remove = useRemoveEvidence();
  const confirm = useConfirm();
  const input = useRef<HTMLInputElement>(null);

  if (obligation.evidence.length === 0 && !canAdd) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Paperclip className="size-3.5 text-muted" />
        <span className="text-xs font-medium text-muted">{t('obligations.evidence')}</span>
        {canAdd && (
          <>
            <input
              ref={input}
              type="file"
              accept={EVIDENCE_ACCEPT}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) add.mutate({ id: obligation.id, file });
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto"
              loading={add.isPending}
              onClick={() => input.current?.click()}
            >
              <Upload /> {t('obligations.addEvidence')}
            </Button>
          </>
        )}
      </div>
      {obligation.evidence.length > 0 && (
        <ul className="space-y-1">
          {obligation.evidence.map((evidence) => (
            <li
              key={evidence.id}
              className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-1.5 text-sm"
            >
              <span className="min-w-0 flex-1 truncate">{evidence.fileName}</span>
              <span className="shrink-0 text-xs text-muted">
                {formatFileSize(evidence.size)} · {formatDate(evidence.creationTime)}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('obligations.downloadEvidence')}
                onClick={async () =>
                  saveBlob(
                    await obligationApi.downloadEvidence(tenantId, obligation.id, evidence.id),
                    evidence.fileName,
                  )
                }
              >
                <Download />
              </Button>
              {(canManage || (canAdd && evidence.uploadedByUserId === userId)) && (
                <Button
                  variant="danger-ghost"
                  size="icon-sm"
                  aria-label={t('obligations.removeEvidence')}
                  loading={remove.isPending}
                  onClick={async () => {
                    const ok = await confirm({
                      title: t('obligations.removeEvidenceTitle'),
                      description: t('obligations.removeEvidenceText', { name: evidence.fileName }),
                      confirmLabel: t('obligations.removeEvidence'),
                      tone: 'danger',
                    });
                    if (ok) remove.mutate({ id: obligation.id, evidenceId: evidence.id });
                  }}
                >
                  <Trash2 />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
