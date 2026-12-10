import { describe, expect, it } from 'vitest';
import { checkUpload, defaultTitle } from './upload';

const settings = { maxUploadSizeInMegabytes: 2, supportedExtensions: ['.pdf', '.docx'] };

describe('checkUpload', () => {
  it('accepts a supported file within the limit', () => {
    expect(checkUpload({ name: 'Tedarik.PDF', size: 1024 }, settings)).toBeNull();
  });

  it('rejects other formats, empty and oversized files', () => {
    expect(checkUpload({ name: 'notes.txt', size: 10 }, settings)).toEqual({
      kind: 'extension',
      allowed: ['.pdf', '.docx'],
    });
    expect(checkUpload({ name: 'a.pdf', size: 0 }, settings)).toEqual({ kind: 'empty' });
    expect(checkUpload({ name: 'a.docx', size: 3 * 1024 * 1024 }, settings)).toEqual({
      kind: 'size',
      maxMegabytes: 2,
    });
  });
});

describe('defaultTitle', () => {
  it('drops the extension', () => {
    expect(defaultTitle('01-hizmet-sozlesmesi.pdf')).toBe('01-hizmet-sozlesmesi');
    expect(defaultTitle('README')).toBe('README');
  });
});
