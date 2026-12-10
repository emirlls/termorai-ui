/** ABP PagedResultDto<T>. */
export interface PagedResult<T> {
  totalCount: number;
  items: T[];
}

/** ABP ListResultDto<T>. */
export interface ListResult<T> {
  items: T[];
}

/** ABP PagedResultRequestDto. */
export interface PagedRequest {
  skipCount?: number;
  maxResultCount?: number;
}

export const DEFAULT_PAGE_SIZE = 20;

/** ABP caps list requests at this page size (LimitedResultRequestDto.MaxMaxResultCount). */
export const MAX_PAGE_SIZE = 100;

/** skipCount / maxResultCount of a 1-based page. */
export const pageRequest = (page: number, pageSize = DEFAULT_PAGE_SIZE): Required<PagedRequest> => ({
  skipCount: (page - 1) * pageSize,
  maxResultCount: pageSize,
});
