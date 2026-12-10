import { MessagesSquare, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink, useParams } from 'react-router';
import { paths } from '@/shared/config/paths';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { formatRelative } from '@/shared/lib/datetime';
import { ButtonLink } from '@/shared/ui/Button';
import { PageHeader, Skeleton } from '@/shared/ui/States';
import { ConversationView } from '../components/ConversationView';
import { NewConversation } from '../components/NewConversation';
import { useConversations } from '../queries';

/** Questions about contracts, answered only from their text with citations; the list keeps the user's own. */
export default function AssistantPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('assistant.title'));
  const { conversationId } = useParams();
  const conversations = useConversations();

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<MessagesSquare />}
        title={t('assistant.title')}
        description={t('assistant.subtitle')}
        actions={
          conversationId && (
            <ButtonLink to={paths.assistant} variant="secondary">
              <Plus /> {t('assistant.new')}
            </ButtonLink>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <aside className="space-y-1">
          <p className="px-3 pb-1.5 text-xs font-medium text-subtle">{t('assistant.history')}</p>
          {conversations.isPending ? (
            <Skeleton className="h-40" />
          ) : conversations.data?.length ? (
            conversations.data.map((conversation) => (
              <NavLink
                key={conversation.id}
                to={paths.conversation(conversation.id)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-xl px-3 py-2 text-sm transition',
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted hover:bg-surface-2 hover:text-foreground',
                  )
                }
              >
                <span className="block truncate font-medium">{conversation.title}</span>
                <span className="block text-xs text-subtle">
                  {formatRelative(conversation.lastMessageAt)}
                </span>
              </NavLink>
            ))
          ) : (
            <p className="px-3 text-sm text-muted">{t('assistant.noConversations')}</p>
          )}
        </aside>
        {conversationId ? (
          <ConversationView key={conversationId} conversationId={conversationId} />
        ) : (
          <NewConversation />
        )}
      </div>
    </div>
  );
}
