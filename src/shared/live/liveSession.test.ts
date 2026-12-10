import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IDLE_TIMEOUT_MS, startLiveConnection } from './liveSession';

interface FakeStream {
  push: (text: string) => void;
  close: () => void;
  aborted: () => boolean;
}

/** A fetch whose responses are streams the test writes into; each call answers with the next status. */
const fakeFetch = (statuses: number[]) => {
  const streams: FakeStream[] = [];
  const fetch = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => {
    const status = statuses.shift() ?? 200;
    let controller!: ReadableStreamDefaultController<Uint8Array>;
    const body = new ReadableStream<Uint8Array>({ start: (c) => void (controller = c) });
    const encoder = new TextEncoder();
    streams.push({
      push: (text) => controller.enqueue(encoder.encode(text)),
      close: () => controller.close(),
      aborted: () => !!init?.signal?.aborted,
    });
    init?.signal?.addEventListener('abort', () =>
      controller.error(new DOMException('aborted', 'AbortError')),
    );
    return Promise.resolve({ status, body } as Response);
  });
  return { fetch, streams };
};

const start = (statuses: number[], refreshToken = vi.fn(() => Promise.resolve())) => {
  const { fetch, streams } = fakeFetch(statuses);
  const events: string[] = [];
  const connected: boolean[] = [];
  let renewed: () => void = () => undefined;
  const stop = startLiveConnection({
    url: '/live',
    getToken: () => Promise.resolve('token'),
    refreshToken,
    onTokenRenewed: (listener) => {
      renewed = listener;
      return () => undefined;
    },
    onEvent: (name, data) => {
      if (data === 'boom') throw new Error('handler failed');
      events.push(`${name}:${data}`);
    },
    onConnectedChange: (value) => connected.push(value),
    fetch,
  });
  return { fetch, streams, events, connected, stop, renew: () => renewed() };
};

const settle = () => vi.advanceTimersByTimeAsync(0);

describe('startLiveConnection', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reports a drop and reconnects after a second', async () => {
    const live = start([200, 200]);
    await settle();
    expect(live.connected).toEqual([true]);

    live.streams[0].close();
    await settle();
    expect(live.connected).toEqual([true, false]);

    await vi.advanceTimersByTimeAsync(1000);
    expect(live.fetch).toHaveBeenCalledTimes(2);
    expect(live.connected).toEqual([true, false, true]);
    live.stop();
  });

  it('stays down when a newer connection replaced it', async () => {
    const live = start([200]);
    await settle();
    live.streams[0].push('event: replaced\ndata: {}\n\n');
    live.streams[0].close();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(live.fetch).toHaveBeenCalledTimes(1);
    expect(live.connected).toEqual([true, false]);
  });

  it('keeps reading after a handler throws', async () => {
    const live = start([200]);
    await settle();
    live.streams[0].push('event: work-finished\ndata: boom\n\nevent: work-finished\ndata: ok\n\n');
    await settle();
    expect(live.events).toEqual(['work-finished:ok']);
    expect(live.fetch).toHaveBeenCalledTimes(1);
    live.stop();
  });

  it('drops a stream that stays silent past the idle timeout', async () => {
    const live = start([200, 200]);
    await settle();
    await vi.advanceTimersByTimeAsync(IDLE_TIMEOUT_MS);
    expect(live.streams[0].aborted()).toBe(true);
    expect(live.connected).toEqual([true, false]);
    live.stop();
  });

  it('waits for a renewed token after a 401 and still backs off', async () => {
    const live = start([401, 200]);
    await settle();
    expect(live.fetch).toHaveBeenCalledTimes(1);

    live.renew();
    await settle();
    expect(live.fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(live.fetch).toHaveBeenCalledTimes(2);
    live.stop();
  });

  it('retries later when the token cannot be refreshed', async () => {
    const live = start(
      [401, 200],
      vi.fn(() => Promise.reject(new Error('offline'))),
    );
    await settle();
    await vi.advanceTimersByTimeAsync(1000);
    expect(live.fetch).toHaveBeenCalledTimes(2);
    live.stop();
  });

  it('marks the request as AJAX so an expired token gets a 401, not a redirect to the login page', async () => {
    const live = start([200]);
    await settle();
    const init = live.fetch.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get('X-Requested-With')).toBe('XMLHttpRequest');
    live.stop();
  });

  it('closes the open request on stop and reports nothing after it', async () => {
    const live = start([200]);
    await settle();
    live.stop();
    await settle();
    expect(live.streams[0].aborted()).toBe(true);
    expect(live.connected).toEqual([true]);
  });
});
