import { Upload } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCollectionOptions } from '@/features/collections/queries';
import { useWorkspaceSettings } from '@/features/workspaces/queries';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { checkUpload, defaultTitle, DOCUMENT_TITLE_MAX } from '../model/upload';
import { useUploadDocument } from '../queries';
import { FilePicker } from './FilePicker';
import { useUploadProblemText } from './useUploadProblemText';

/**
 * Uploads a contract into a collection. The file is checked here against the workspace's limits first; processing
 * then runs in the background and the document page follows it.
 */
export function UploadDocumentDialog({
  open,
  onOpenChange,
  collectionId: fixedCollectionId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collectionId?: string;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const settings = useWorkspaceSettings();
  const collections = useCollectionOptions();
  const upload = useUploadDocument();
  const problemText = useUploadProblemText();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [collectionId, setCollectionId] = useState(fixedCollectionId ?? '');
  const problem = file && settings.data ? checkUpload(file, settings.data) : null;
  const chosenCollection = fixedCollectionId ?? collectionId;
  const canSend =
    !!file && !problem && !!chosenCollection && !!settings.data && title.length <= DOCUMENT_TITLE_MAX;

  const close = (next: boolean) => {
    if (upload.isPending) return;
    if (!next) {
      setFile(null);
      setTitle('');
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        title={t('upload.title')}
        description={t('upload.text')}
        dismissible={!upload.isPending}
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)} disabled={upload.isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={!canSend}
              loading={upload.isPending}
              onClick={() =>
                upload.mutate(
                  { collectionId: chosenCollection, title: title.trim() || null, file: file! },
                  {
                    onSuccess: (detail) => {
                      close(false);
                      navigate(paths.document(detail.document.id));
                    },
                  },
                )
              }
            >
              <Upload /> {t('upload.send')}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {!fixedCollectionId && (
            <Field label={t('upload.collection')}>
              <Select value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
                <option value="">{t('upload.pickCollection')}</option>
                {collections.data?.items.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={t('upload.file')} error={problemText(problem)}>
            <FilePicker
              file={file}
              accept={settings.data?.supportedExtensions ?? ['.pdf', '.docx']}
              disabled={upload.isPending}
              onChange={(next) => {
                setFile(next);
                if (next && !title) setTitle(defaultTitle(next.name));
              }}
            />
          </Field>
          <Field
            label={t('upload.documentTitle')}
            hint={t('upload.documentTitleHint')}
            optional
            optionalLabel={t('common.optional')}
          >
            <Input value={title} maxLength={DOCUMENT_TITLE_MAX} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <p className="text-xs text-subtle">{t('upload.syntheticHint')}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
