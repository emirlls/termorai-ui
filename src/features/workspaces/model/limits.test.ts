import { describe, expect, it } from 'vitest';
import { INVITATION_TOKEN, workspaceLabel } from './limits';

describe('workspaceLabel', () => {
  it('prefers the name and falls back to a short id', () => {
    expect(workspaceLabel('0d6f1f5e-0000-0000-0000-000000000000', 'Demo Lojistik')).toBe('Demo Lojistik');
    expect(workspaceLabel('0d6f1f5e-0000-0000-0000-000000000000', '  ')).toBe('#0d6f1f5e');
  });
});

describe('INVITATION_TOKEN', () => {
  it('accepts base64url tokens only', () => {
    expect(INVITATION_TOKEN.test('aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-a')).toBe(true);
    expect(INVITATION_TOKEN.test('short')).toBe(false);
    expect(INVITATION_TOKEN.test('has space in it and is long enough')).toBe(false);
  });
});
