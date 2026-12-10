import { describe, expect, it } from 'vitest';
import { loginWithReturn, paths, safeReturnUrl } from './paths';

describe('return urls', () => {
  it('keeps in-app paths', () => {
    expect(safeReturnUrl('/documents/1?tab=risks')).toBe('/documents/1?tab=risks');
  });

  it('rejects anything that could leave the app (open redirect)', () => {
    expect(safeReturnUrl('https://evil.example')).toBe('/');
    expect(safeReturnUrl('//evil.example')).toBe('/');
    expect(safeReturnUrl('/\\evil.example')).toBe('/');
    expect(safeReturnUrl('\\evil.example')).toBe('/');
    expect(safeReturnUrl('/\t/evil.example')).toBe('/');
    expect(safeReturnUrl('evil.example')).toBe('/');
    expect(safeReturnUrl('')).toBe('/');
    expect(safeReturnUrl(null)).toBe('/');
  });

  it('builds login and register links with the encoded target', () => {
    expect(loginWithReturn('/join?token=abc')).toBe('/login?returnUrl=%2Fjoin%3Ftoken%3Dabc');
    expect(loginWithReturn('/documents', 'register')).toBe('/register?returnUrl=%2Fdocuments');
  });
});

describe('feature paths', () => {
  it('match the router', () => {
    expect(paths.collection('c1')).toBe('/collections/c1');
    expect(paths.conversation('a1')).toBe('/assistant/a1');
    expect(paths.review('r1')).toBe('/reviews/r1');
  });

  it('open a document section and a cited page', () => {
    expect(paths.document('d1')).toBe('/documents/d1');
    expect(paths.document('d1', 'overview')).toBe('/documents/d1');
    expect(paths.document('d1', 'risks')).toBe('/documents/d1?tab=risks');
    expect(paths.document('d1', 'viewer', 2)).toBe('/documents/d1?tab=viewer&page=2');
    expect(paths.document('d1', 'viewer', null)).toBe('/documents/d1?tab=viewer');
  });
});
