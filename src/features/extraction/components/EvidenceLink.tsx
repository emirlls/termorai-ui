import { Quote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { viewerLink } from '@/features/documents/model/viewerTarget';

/** The quote a value rests on, linking to its page in the viewer with the quote marked. */
export function EvidenceLink({
  documentId,
  versionId,
  quote,
  page,
}: {
  documentId: string;
  versionId?: string | null;
  quote: string | null;
  page: number | null;
}) {
  const { t } = useTranslation();
  if (!quote) return null;
  const link = viewerLink(documentId, page, quote, versionId);
  return (
    <Link
      to={link.to}
      state={link.state}
      className="group flex gap-2 rounded-xl border border-border bg-surface-2/60 px-3 py-2 text-sm text-muted transition hover:border-primary/40"
    >
      <Quote className="mt-0.5 size-3.5 shrink-0 text-subtle" />
      <span className="min-w-0">
        <span className="italic">“{quote}”</span>{' '}
        <span className="text-xs font-medium whitespace-nowrap text-primary group-hover:underline">
          {page != null ? t('fields.openPage', { page }) : t('fields.openViewer')}
        </span>
      </span>
    </Link>
  );
}
