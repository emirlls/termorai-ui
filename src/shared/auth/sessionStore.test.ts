import { afterEach, describe, expect, it, vi } from 'vitest';
import { onTokenRenewed, useSessionStore, type Session } from './sessionStore';

const session = (accessToken: string): Session => ({
  accessToken,
  refreshToken: 'r',
  expiresAt: Date.now() + 60_000,
});

describe('onTokenRenewed', () => {
  afterEach(() => useSessionStore.setState({ session: null, endReason: null }));

  it('fires when the access token of a running session is replaced', () => {
    useSessionStore.getState().start(session('a'));
    const listener = vi.fn();
    const stop = onTokenRenewed(listener);

    useSessionStore.getState().update(session('b'));
    stop();

    expect(listener).toHaveBeenCalledOnce();
  });

  it('stays quiet when a session starts, ends or keeps its token', () => {
    const listener = vi.fn();
    const stop = onTokenRenewed(listener);

    useSessionStore.getState().start(session('a'));
    useSessionStore.getState().update(session('a'));
    useSessionStore.getState().end('logout');
    stop();

    expect(listener).not.toHaveBeenCalled();
  });
});
