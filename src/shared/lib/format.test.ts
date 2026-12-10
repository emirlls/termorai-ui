import { describe, expect, it } from 'vitest';
import { formatFileSize } from './format';

describe('format', () => {
  it('formats file sizes', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(3 * 1024 * 1024)).toBe('3.0 MB');
    expect(formatFileSize(null)).toBe('–');
  });
});
