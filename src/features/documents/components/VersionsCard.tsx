import { Download, FileStack, Upload } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Can } from '@/features/auth/components/Can';
import { useMemberNames, useWorkspaceSettings } from '@/features/workspaces/queries';
import { DocumentPermissions } from '@/shared/domain/permissions';
import { formatDateTime } from '@/shared/lib/datetime';
import { formatFileSize } from '@/shared/lib/format';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Form';
import { checkUpload } from '../model/upload';
import { useDownloadVersion, useUploadVersion } from '../queries';
import type { DocumentVersion } from '../types';
import { FilePicker } from './FilePicker';
import { useUploadProblemText } from './useUploadProblemText';

function NewVersionDialog({
  documentId,
  open,
  onOpenChange,
}: {
  documentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const settings = useWorkspaceSettings();
  const upload = useUploadVersion(documentId);
  const problemText = useUploadProblemText();
  const [file, setFile] = useState<File | null>(null);
  const problem = file && settings.data ? checkUpload(file, settings.data) : null;

  const close = (next: boolean) => {
    if (upload.isPending) return;
    if (!next) setFile(null);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        title={t('versions.uploadTitle')}
        description={t('versions.uploadText')}
        dismissible={!upload.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)} disabled={upload.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={!file || !!problem}
              loading={upload.isPending}
              onClick={() => upload.mutate(file!, { onSuccess: () => close(false) })}
            >
              <Upload /> {t('upload.send')}
            </Button>
          </>
        }
      >
        <Field label={t('upload.file')} error={problemText(problem)}>
          <FilePicker
            file={file}
            accept={settings.data?.supportedExtensions ?? ['.pdf', '.docx']}
            disabled={upload.isPending}
            onChange={setFile}
          />
        </Field>
      </DialogContent>
    </Dialog>
  );
}

/** The document's versions, newest first, with download and a new-version upload. */
export function VersionsCard({
  documentId,
  versions,
  currentVersionId,
  archived,
}: {
  documentId: string;
  versions: DocumentVersion[];
  currentVersionId: string | null;
  archived: boolean;
}) {
  const { t } = useTranslation();
  const memberName = useMemberNames();
  const download = useDownloadVersion(documentId);
  const [uploading, setUploading] = useState(false);

  return (
    <Card>
      <CardHeader
        icon={<FileStack />}
        title={t('versions.title')}
        actions={
          !archived && (
            <Can permission={DocumentPermissions.Upload}>
              <Button variant="secondary" size="sm" onClick={() => setUploading(true)}>
                <Upload /> {t('versions.upload')}
              </Button>
            </Can>
          )
        }
      />
      <CardContent>
        <ul className="divide-y divide-border">
          {versions.map((version) => (
            <li key={version.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="grid size-9 place-items-center rounded-xl bg-surface-2 text-sm font-semibold">
                v{version.versionNumber}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {version.fileName}{' '}
                  {version.id === currentVersionId && <Badge tone="primary">{t('versions.current')}</Badge>}
                </p>
                <p className="text-xs text-muted">
                  {[
                    formatFileSize(version.sizeInBytes),
                    version.pageCount != null && t('versions.pages', { count: version.pageCount }),
                    version.language?.toUpperCase(),
                    formatDateTime(version.uploadedAt),
                    memberName(version.uploadedByUserId),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <Can permission={DocumentPermissions.Download}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t('common.download')}
                  loading={download.isPending && download.variables?.versionId === version.id}
                  onClick={() => download.mutate({ versionId: version.id, fileName: version.fileName })}
                >
                  <Download />
                </Button>
              </Can>
            </li>
          ))}
        </ul>
      </CardContent>
      <NewVersionDialog documentId={documentId} open={uploading} onOpenChange={setUploading} />
    </Card>
  );
}
