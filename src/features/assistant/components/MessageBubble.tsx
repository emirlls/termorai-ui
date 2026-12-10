import { Lock, ShieldAlert, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { viewerLink } from '@/features/documents/model/viewerTarget';
import { MessageRole, AnswerStatus } from '@/shared/domain/enums';
import { useFailureReason } from '@/shared/localization/useFailureReason';
import { Spinner } from '@/shared/ui/Spinner';
import { isAnswerPending, splitCitations } from '../model/conversation';
import type { ConversationMessage } from '../types';

/** A question, or an answer with its numbered sources; each source opens its page in the viewer. */
export function MessageBubble({ message }: { message: ConversationMessage }) {
  const { t } = useTranslation();
  const reason = useFailureReason();

  if (message.role === MessageRole.User) {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground whitespace-pre-wrap">
        {message.content}
      </div>
    );
  }

  if (isAnswerPending(message.status)) {
    return (
      <div className="flex items-center gap-2.5 text-sm text-muted" role="status">
        <Spinner className="size-4 text-primary" /> {t('assistant.thinking')}
      </div>
    );
  }

  if (message.status === AnswerStatus.Failed) {
    return (
      <p className="flex items-center gap-2 text-sm text-danger">
        <TriangleAlert className="size-4" /> {t('assistant.failed', { reason: reason(message.failureCode) })}
      </p>
    );
  }

  if (message.contentWithheld) {
    return (
      <p className="flex max-w-[92%] items-start gap-2 rounded-2xl rounded-bl-md border border-border bg-surface-2 px-4 py-3 text-sm text-muted">
        <Lock className="mt-0.5 size-4 shrink-0" /> {t('assistant.withheld')}
      </p>
    );
  }

  const anchor = (label: string) => `citation-${message.id}-${label}`;

  return (
    <div className="max-w-[92%] space-y-3 rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 shadow-card">
      {message.insufficientEvidence && (
        <p className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft px-3 py-2 text-sm text-warning">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" /> {t('assistant.insufficientEvidence')}
        </p>
      )}
      <p className="text-sm leading-relaxed whitespace-pre-wrap">
        {splitCitations(message.content).map((part, index) =>
          part.kind === 'text' ? (
            <span key={index}>{part.text}</span>
          ) : (
            <a
              key={index}
              href={`#${anchor(part.label)}`}
              className="mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded-md bg-primary-soft px-1 align-text-top text-[11px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              {part.label}
            </a>
          ),
        )}
      </p>
      {message.citations.length > 0 && (
        <ol className="space-y-2">
          {message.citations.map((citation) => {
            const link = viewerLink(
              citation.documentId,
              citation.pageNumber,
              citation.quote,
              citation.documentVersionId,
            );
            return (
              <li key={citation.label} id={anchor(citation.label)} className="scroll-mt-24">
                <Link
                  to={link.to}
                  state={link.state}
                  className="flex gap-3 rounded-xl border border-border bg-surface-2/50 px-3 py-2.5 text-sm transition hover:border-primary/40"
                >
                  <span className="mt-0.5 font-semibold text-primary">{citation.label}</span>
                  <span className="min-w-0">
                    <span className="block font-medium">
                      {citation.documentTitle ?? t('common.untitled')}
                      <span className="font-normal text-subtle">
                        {[
                          citation.pageNumber != null &&
                            ` · ${t('search.page', { page: citation.pageNumber })}`,
                          citation.sectionHeading && ` · ${citation.sectionHeading}`,
                        ]
                          .filter(Boolean)
                          .join('')}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-muted italic">“{citation.quote}”</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
      <p className="text-xs text-subtle">{t('assistant.aiNotice')}</p>
    </div>
  );
}
