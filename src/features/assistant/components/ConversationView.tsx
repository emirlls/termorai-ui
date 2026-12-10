import { FileText, FolderKanban, Library, Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { useCollectionNames } from '@/features/collections/queries';
import { paths } from '@/shared/config/paths';
import { ConversationScope } from '@/shared/domain/enums';
import { Button } from '@/shared/ui/Button';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Textarea } from '@/shared/ui/Form';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { hasPendingAnswer, MAX_MESSAGES, QUESTION_MAX } from '../model/conversation';
import { useAskQuestion, useConversation, useDeleteConversation } from '../queries';
import { MessageBubble } from './MessageBubble';

export function ConversationView({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const collectionNames = useCollectionNames();
  const detail = useConversation(conversationId);
  const ask = useAskQuestion(conversationId);
  const remove = useDeleteConversation();
  const [question, setQuestion] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const messageCount = detail.data?.messages.length ?? 0;

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messageCount]);

  if (detail.isPending) return <Skeleton className="h-96" />;
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />;

  const { conversation, messages } = detail.data;
  const waiting = hasPendingAnswer(messages);
  const full = messages.length >= MAX_MESSAGES;

  return (
    <div className="flex min-h-[60vh] flex-col rounded-2xl border border-border bg-surface-2/40">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{conversation.title}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            {conversation.scope === ConversationScope.Document && conversation.documentId ? (
              <Link
                to={paths.document(conversation.documentId)}
                className="inline-flex items-center gap-1 hover:text-primary"
              >
                <FileText className="size-3.5" /> {t('assistant.aboutDocument')}
              </Link>
            ) : conversation.collectionId ? (
              <span className="inline-flex items-center gap-1">
                <FolderKanban className="size-3.5" />
                {t('assistant.aboutCollection', {
                  name: collectionNames.get(conversation.collectionId) ?? '–',
                })}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Library className="size-3.5" /> {t('assistant.aboutWorkspace')}
              </span>
            )}
          </p>
        </div>
        <Button
          variant="danger-ghost"
          size="icon-sm"
          aria-label={t('assistant.delete')}
          loading={remove.isPending}
          onClick={async () => {
            const ok = await confirm({
              title: t('assistant.deleteTitle'),
              description: t('assistant.deleteText'),
              confirmLabel: t('assistant.delete'),
              tone: 'danger',
            });
            if (ok) remove.mutate(conversation.id, { onSuccess: () => navigate(paths.assistant) });
          }}
        >
          <Trash2 />
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        <div ref={end} />
      </div>

      <form
        className="flex gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim() && !waiting) ask.mutate(question.trim(), { onSuccess: () => setQuestion('') });
        }}
      >
        <Textarea
          rows={2}
          maxLength={QUESTION_MAX}
          value={question}
          disabled={full}
          aria-label={t('assistant.question')}
          placeholder={
            full ? t('assistant.full') : waiting ? t('assistant.waitForAnswer') : t('assistant.followUp')
          }
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <Button
          type="submit"
          size="icon"
          aria-label={t('assistant.ask')}
          disabled={!question.trim() || waiting || full}
          loading={ask.isPending}
        >
          <Send />
        </Button>
      </form>
    </div>
  );
}
