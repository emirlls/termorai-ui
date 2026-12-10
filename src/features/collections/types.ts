import type { CollectionKind, CollectionVisibility, ContractCategory } from '@/shared/domain/enums';

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  category: ContractCategory;
  kind: CollectionKind;
  visibility: CollectionVisibility;
  /** New documents get a review task automatically. */
  requiresReview: boolean;
  isArchived: boolean;
  creationTime: string;
  memberCount: number;
}

export interface CollectionSaveInput {
  name: string;
  description: string | null;
  category: ContractCategory;
  requiresReview: boolean;
  /** Used on create only; the API keeps the kind a collection was created with. */
  kind: CollectionKind;
  visibility: CollectionVisibility;
}

export interface CollectionMember {
  userId: string;
  userName: string | null;
  email: string | null;
  fullName: string | null;
  addedAt: string;
}

export interface CollectionListInput {
  filter?: string;
  includeArchived?: boolean;
  skipCount?: number;
  maxResultCount?: number;
}
