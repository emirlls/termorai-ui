import { FileSearch } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { Select } from '@/shared/ui/Form';
import { EmptyState, ErrorState, Skeleton } from '@/shared/ui/States';
import { markQuote } from '../model/highlight';
import type { ViewerState } from '../model/viewerTarget';
import { useDocumentPages } from '../queries';
import type { DocumentVersion } from '../types';

/**
 * The text extracted from a version, page by page: the place a citation, a field's evidence or a finding points to.
 * It shows the extracted text, not the original layout; the original file stays one download away.
 */
export function DocumentViewer({
  documentId,
  versions,
  currentVersionId,
  page,
}: {
  documentId: string;
  versions: DocumentVersion[];
  currentVersionId: string | null;
  page: number | null;
}) {
  const { t } = useTranslation();
  const location = useLocation();
  const state = (location.state ?? {}) as ViewerState;
  // A version picked here holds until the next link into the viewer, which names its own version.
  const [picked, setPicked] = useState<{ locationKey: string; versionId: string } | null>(null);
  const versionId =
    (picked?.locationKey === location.key ? picked.versionId : null) ?? state.versionId ?? currentVersionId;
  const setVersionId = (id: string) => setPicked({ locationKey: location.key, versionId: id });
  const pages = useDocumentPages(documentId, versionId);
  const target = useRef<HTMLElement>(null);

  useEffect(() => {
    if (pages.data) target.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pages.data, page]);

  if (!versionId) return <EmptyState icon={<FileSearch />} title={t('viewer.noVersion')} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{t('viewer.hint')}</p>
        {versions.length > 1 && (
          <Select
            aria-label={t('viewer.version')}
            className="w-auto"
            value={versionId}
            onChange={(e) => setVersionId(e.target.value)}
          >
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                v{version.versionNumber} · {version.fileName}
              </option>
            ))}
          </Select>
        )}
      </div>

      {pages.isPending ? (
        <Skeleton className="h-96" />
      ) : pages.isError ? (
        <ErrorState error={pages.error} onRetry={() => pages.refetch()} />
      ) : pages.data.pages.length === 0 ? (
        <EmptyState icon={<FileSearch />} title={t('viewer.empty')} description={t('viewer.emptyText')} />
      ) : (
        <div className="space-y-4">
          {pages.data.pages.map((item, index) => {
            const isTarget = page != null && item.pageNumber === page;
            return (
              <article
                key={item.pageNumber ?? index}
                ref={isTarget ? target : undefined}
                className={cn(
                  'scroll-mt-24 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-7',
                  isTarget && 'border-primary ring-4 ring-primary-soft',
                )}
              >
                <p className="mb-3 text-xs font-medium text-subtle">
                  {item.pageNumber != null
                    ? t('viewer.page', { page: item.pageNumber })
                    : t('viewer.noPages')}
                </p>
                <p className="font-serif text-[15px] leading-relaxed whitespace-pre-wrap">
                  {(isTarget ? markQuote(item.text, state.quote) : [{ text: item.text, marked: false }]).map(
                    (part, partIndex) =>
                      part.marked ? (
                        <mark key={partIndex} className="rounded bg-accent-soft px-0.5 text-foreground">
                          {part.text}
                        </mark>
                      ) : (
                        <span key={partIndex}>{part.text}</span>
                      ),
                  )}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
