import { describe, expect, it } from 'vitest';
import { resolveDocumentTab, visibleDocumentTabs } from './tabs';

describe('document tabs', () => {
  it('shows every tab for an analysed contract and a reviewer', () => {
    expect(visibleDocumentTabs({ indexOnly: false, canReview: true })).toEqual([
      'overview',
      'fields',
      'obligations',
      'risks',
      'viewer',
      'compare',
      'reviews',
    ]);
  });

  it('leaves out obligations without their permission', () => {
    expect(visibleDocumentTabs({ indexOnly: false, canReview: false, canSeeObligations: false })).toEqual([
      'overview',
      'fields',
      'risks',
      'viewer',
      'compare',
    ]);
  });

  it('leaves out fields and findings of a general document and reviews without permission', () => {
    expect(visibleDocumentTabs({ indexOnly: true, canReview: false })).toEqual([
      'overview',
      'viewer',
      'compare',
    ]);
  });

  it('falls back to the overview for a tab that is not visible', () => {
    const visible = visibleDocumentTabs({ indexOnly: true, canReview: true });
    expect(resolveDocumentTab('risks', visible)).toBe('overview');
    expect(resolveDocumentTab('viewer', visible)).toBe('viewer');
    expect(resolveDocumentTab(null, visible)).toBe('overview');
  });
});
