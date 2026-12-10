import { MessagesSquare, Send } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import { useCollectionOptions } from '@/features/collections/queries';
import { useDocuments } from '@/features/documents/queries';
import { MAX_PAGE_SIZE } from '@/shared/api/types';
import { paths } from '@/shared/config/paths';
import { ConversationScope, DocumentStatus } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Select, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { QUESTION_MAX } from '../model/conversation';
import { useStartConversation } from '../queries';

/**
 * Starts a conversation with its first question: about everything the user may read (the default), one document or
 * one collection. What is readable is decided by the API for each question, never by this form.
 */
export function NewConversation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const preset = (useLocation().state ?? {}) as { documentId?: string };
  const [scope, setScope] = useState<ConversationScope>(
    preset.documentId ? ConversationScope.Document : ConversationScope.Workspace,
  );
  const [documentId, setDocumentId] = useState(preset.documentId ?? '');
  const [collectionId, setCollectionId] = useState('');
  const [question, setQuestion] = useState('');
  const collections = useCollectionOptions();
  const documents = useDocuments({ maxResultCount: MAX_PAGE_SIZE });
  const start = useStartConversation();
  const answerable = (documents.data?.items ?? []).filter(
    (document) =>
      document.status === DocumentStatus.Ready || document.status === DocumentStatus.PartiallyReady,
  );
  const target =
    scope === ConversationScope.Workspace
      ? 'workspace'
      : scope === ConversationScope.Document
        ? documentId
        : collectionId;

  return (
    <Card>
      <CardHeader
        icon={<MessagesSquare />}
        title={t('assistant.newTitle')}
        description={t('assistant.newText')}
      />
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!target || !question.trim()) return;
            start.mutate(
              {
                scope,
                documentId: scope === ConversationScope.Document ? documentId : null,
                collectionId: scope === ConversationScope.Collection ? collectionId : null,
                question: question.trim(),
              },
              { onSuccess: (detail) => navigate(paths.conversation(detail.conversation.id)) },
            );
          }}
        >
          <Segmented
            ariaLabel={t('assistant.scope')}
            value={scope}
            onChange={setScope}
            options={[
              { value: ConversationScope.Workspace, label: t('assistant.scopeWorkspace') },
              { value: ConversationScope.Document, label: t('assistant.scopeDocument') },
              { value: ConversationScope.Collection, label: t('assistant.scopeCollection') },
            ]}
          />
          {scope === ConversationScope.Workspace && (
            <p className="text-sm text-muted">{t('assistant.workspaceHint')}</p>
          )}
          {scope === ConversationScope.Document && (
            <Field label={t('assistant.document')} hint={t('assistant.documentHint')}>
              <Select value={documentId} onChange={(e) => setDocumentId(e.target.value)}>
                <option value="">{t('assistant.pickDocument')}</option>
                {answerable.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.title}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          {scope === ConversationScope.Collection && (
            <Field label={t('assistant.collection')}>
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
          <Field label={t('assistant.question')}>
            <Textarea
              rows={3}
              maxLength={QUESTION_MAX}
              value={question}
              placeholder={t('assistant.placeholder')}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={!target || !question.trim()} loading={start.isPending}>
            <Send /> {t('assistant.ask')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
