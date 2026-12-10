import { FileText, Search } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useCollectionNames, useCollectionOptions } from '@/features/collections/queries';
import { viewerLink } from '@/features/documents/model/viewerTarget';
import { SearchMode } from '@/shared/domain/enums';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { enumName } from '@/shared/lib/enums';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent } from '@/shared/ui/Card';
import { Input, Select } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/shared/ui/States';
import { SEARCH_QUERY_MAX, SEARCH_RESULT_COUNT } from '../model/limits';
import { useSearch } from '../queries';
import type { SearchRequest } from '../types';

/** Keyword, semantic or hybrid search over the passages of the readable documents, each hit opening its page. */
export default function SearchPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('search.title'));
  const collections = useCollectionOptions();
  const collectionNames = useCollectionNames();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>(SearchMode.Hybrid);
  const [collectionId, setCollectionId] = useState('');
  const [submitted, setSubmitted] = useState<SearchRequest | null>(null);
  const search = useSearch(submitted);

  return (
    <div className="space-y-6">
      <PageHeader icon={<Search />} title={t('search.title')} description={t('search.subtitle')} />
      <Card>
        <CardContent className="pt-5">
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = query.trim();
              if (trimmed)
                setSubmitted({
                  query: trimmed,
                  mode,
                  collectionId: collectionId || null,
                  maxResultCount: SEARCH_RESULT_COUNT,
                });
            }}
          >
            <div className="flex gap-2">
              <Input
                value={query}
                maxLength={SEARCH_QUERY_MAX}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('search.placeholder')}
                aria-label={t('search.query')}
              />
              <Button type="submit" disabled={!query.trim()} loading={search.isFetching}>
                <Search /> {t('search.submit')}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Segmented
                ariaLabel={t('search.mode')}
                value={mode}
                onChange={setMode}
                options={[SearchMode.Hybrid, SearchMode.Keyword, SearchMode.Semantic].map((value) => ({
                  value,
                  label: t(`enums.SearchMode.${enumName(SearchMode, value)}`),
                }))}
              />
              <Select
                aria-label={t('search.collection')}
                className="w-auto"
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
              >
                <option value="">{t('documents.allCollections')}</option>
                {collections.data?.items.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </Select>
            </div>
          </form>
        </CardContent>
      </Card>

      {!submitted ? (
        <EmptyState icon={<Search />} title={t('search.start')} description={t('search.startText')} />
      ) : search.isPending ? (
        <Skeleton className="h-72" />
      ) : search.isError ? (
        <ErrorState error={search.error} onRetry={() => search.refetch()} />
      ) : (
        <div className="space-y-3">
          {!search.data.semanticAvailable && submitted.mode !== SearchMode.Keyword && (
            <p className="rounded-xl border border-warning/30 bg-warning-soft px-3 py-2 text-sm text-warning">
              {t('search.semanticUnavailable')}
            </p>
          )}
          <p className="text-sm text-muted">
            {t('search.resultCount', {
              count: search.data.results.length,
              mode: t(`enums.SearchMode.${enumName(SearchMode, search.data.mode)}`),
            })}
          </p>
          {search.data.results.length === 0 ? (
            <EmptyState icon={<Search />} title={t('search.noResults')} />
          ) : (
            <ul className="space-y-3">
              {search.data.results.map((hit) => {
                const link = viewerLink(
                  hit.documentId,
                  hit.pageNumber,
                  hit.snippet.slice(0, 160),
                  hit.documentVersionId,
                );
                return (
                  <li key={hit.chunkId}>
                    <Link
                      to={link.to}
                      state={link.state}
                      className="block rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:border-primary/40"
                    >
                      <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
                        <FileText className="size-4 text-primary" /> {hit.documentTitle}
                        <span className="text-xs font-normal text-muted">
                          {[
                            collectionNames.get(hit.collectionId),
                            hit.pageNumber != null && t('search.page', { page: hit.pageNumber }),
                            hit.sectionHeading,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </p>
                      <p className="mt-2 text-sm text-muted">{hit.snippet}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
