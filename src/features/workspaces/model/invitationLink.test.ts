import { describe, expect, it } from 'vitest';
import { invitationLink } from './invitationLink';

describe('invitationLink', () => {
  it('points to the join page with the token', () => {
    expect(invitationLink('https://app.example.test', 'abc_-1')).toBe(
      'https://app.example.test/join?token=abc_-1',
    );
  });
});
