import { nextStep, reconnectDelay } from './liveConnection';
import { createSseParser } from './sseParser';

/** The server pings every 25 s; a stream silent for this long is stuck (a buffering proxy) and is dropped. */
export const IDLE_TIMEOUT_MS = 60_000;

/** Sent by the server when a newer connection of the same user took this one's place. */
const REPLACED_EVENT = 'replaced';

export interface LiveConnectionOptions {
  url: string;
  getToken: () => Promise<string | null>;
  refreshToken: (staleToken?: string) => Promise<unknown>;
  /** Calls the listener when the session gets a new access token; returns the unsubscribe function. */
  onTokenRenewed: (listener: () => void) => () => void;
  onEvent: (name: string, data: string) => void;
  onConnectedChange: (connected: boolean) => void;
  fetch?: typeof fetch;
}

/**
 * Keeps one server-sent events stream open until the returned function is called. Every attempt has its own
 * request, closed when it ends; failures back off from 1 s to 30 s; a 401 waits for a renewed token; a stream
 * replaced by a newer connection stays closed (the screens poll instead).
 */
export function startLiveConnection(options: LiveConnectionOptions): () => void {
  const fetchStream = options.fetch ?? globalThis.fetch.bind(globalThis);
  let stopped = false;
  let connected = false;
  let waitingForToken = false;
  let attempt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let current: AbortController | undefined;

  const setConnected = (value: boolean) => {
    if (stopped || connected === value) return;
    connected = value;
    options.onConnectedChange(value);
  };

  const retryLater = () => {
    if (!stopped) timer = setTimeout(() => void connect(), reconnectDelay(attempt++));
  };

  /** @returns whether a newer connection replaced this one. */
  const read = async (body: ReadableStream<Uint8Array>, connection: AbortController) => {
    let replaced = false;
    const parse = createSseParser((name, data) => {
      if (name === REPLACED_EVENT) {
        replaced = true;
        return;
      }
      try {
        options.onEvent(name, data);
      } catch {
        // One event that cannot be handled must not end the stream.
      }
    });
    const decoder = new TextDecoder();
    const reader = body.getReader();
    let idle = setTimeout(() => connection.abort(), IDLE_TIMEOUT_MS);
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return replaced;
        clearTimeout(idle);
        idle = setTimeout(() => connection.abort(), IDLE_TIMEOUT_MS);
        parse(decoder.decode(value, { stream: true }));
      }
    } finally {
      clearTimeout(idle);
      reader.releaseLock();
    }
  };

  const waitForToken = (token: string | null) => {
    waitingForToken = true;
    options.refreshToken(token ?? undefined).catch(() => {
      if (!waitingForToken) return;
      waitingForToken = false;
      retryLater();
    });
  };

  const connect = async () => {
    const connection = new AbortController();
    current = connection;
    let retry = true;
    try {
      const token = await options.getToken();
      const response = await fetchStream(options.url, {
        // Marked as AJAX like every API call, so an expired token gets a 401 instead of a redirect to the login page.
        headers: {
          Authorization: `Bearer ${token ?? ''}`,
          Accept: 'text/event-stream',
          'X-Requested-With': 'XMLHttpRequest',
        },
        cache: 'no-store',
        signal: connection.signal,
      });
      const step = nextStep(response.status);
      if (step === 'connected' && response.body) {
        attempt = 0;
        setConnected(true);
        retry = !(await read(response.body, connection));
      } else if (step === 'wait-for-token') {
        retry = false;
        waitForToken(token);
      }
    } catch {
      // A dropped connection or an unreachable API: try again below.
    }
    connection.abort();
    setConnected(false);
    if (retry) retryLater();
  };

  const stopFollowingToken = options.onTokenRenewed(() => {
    if (!waitingForToken) return;
    waitingForToken = false;
    retryLater();
  });

  void connect();
  return () => {
    stopped = true;
    clearTimeout(timer);
    current?.abort();
    stopFollowingToken();
  };
}
