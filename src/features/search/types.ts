import type { SearchMode } from '@/shared/domain/enums';

export interface SearchRequest {
  query: string;
  mode: SearchMode;
  collectionId?: string | null;
  documentId?: string | null;
  maxResultCount?: number;
}

export interface SearchHit {
  chunkId: string;
  documentId: string;
  documentVersionId: string;
  documentTitle: string;
  collectionId: string;
  pageNumber: number | null;
  sectionHeading: string | null;
  snippet: string;
  score: number;
}

export interface SearchResponse {
  /** The mode actually used: semantic falls back to keyword while the embedding model is unavailable. */
  mode: SearchMode;
  semanticAvailable: boolean;
  results: SearchHit[];
}
