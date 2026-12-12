import { describe, expect, it } from 'vitest';
import { matchesQuery } from './textMatch';

describe('matchesQuery', () => {
  it('matches everything when nothing is typed', () => {
    expect(matchesQuery('  ', 'Hukuk')).toBe(true);
  });

  it('ignores case and Turkish letters both ways', () => {
    expect(matchesQuery('istanbul', 'İSTANBUL Ofisi')).toBe(true);
    expect(matchesQuery('ISIK', 'Işık Lojistik')).toBe(true);
    expect(matchesQuery('sozlesme', 'Tedarikçi sözleşmeleri')).toBe(true);
    expect(matchesQuery('Şirket', 'sirket evraki')).toBe(true);
  });

  it('needs every typed word, in any order and in any of the texts', () => {
    expect(matchesQuery('leylek emir', 'Emir Leylek')).toBe(true);
    expect(matchesQuery('emir example', 'Emir Leylek', 'emir@example.test')).toBe(true);
    expect(matchesQuery('emir zeynep', 'Emir Leylek')).toBe(false);
  });
});
