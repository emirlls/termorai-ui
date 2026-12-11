import { Quote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { paths } from '@/shared/config/paths';

/** The contract's own sentence an obligation or a suggestion comes from, linked to its page. */
export function SourceQuote({
  documentId,
  text,
  clauseNumber,
  pageNumber,
  canOpen,
}: {
  documentId: string;
  text: string;
  clauseNumber: string | null;
  pageNumber: number | null;
  canOpen: boolean;
}) {
  const { t } = useTranslation();
  const where = [
    clauseNumber && t('suggestions.clause', { number: clauseNumber }),
    pageNumber && t('suggestions.page', { page: pageNumber }),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <blockquote className="space-y-1 rounded-xl border-l-2 border-primary/50 bg-surface-2 px-3 py-2 text-sm">
      <p className="flex gap-2">
        <Quote className="mt-0.5 size-3.5 shrink-0 text-muted" />
        <span>{text}</span>
      </p>
      {where &&
        (canOpen ? (
          <Link
            to={paths.document(documentId, 'viewer', pageNumber)}
            className="text-xs text-primary hover:underline"
          >
            {where}
          </Link>
        ) : (
          <p className="text-xs text-muted">{where}</p>
        ))}
    </blockquote>
  );
}
