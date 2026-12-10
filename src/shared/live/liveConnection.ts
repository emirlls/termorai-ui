const FIRST_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

/** Waits before the next attempt to open the live stream: 1 s, doubling, at most 30 s. */
export const reconnectDelay = (attempt: number) => Math.min(MAX_DELAY_MS, FIRST_DELAY_MS * 2 ** attempt);

/**
 * What to do after an attempt to open the live stream: read it, try again later, or wait for a renewed token (a
 * 401 would only repeat until the session gets one).
 */
export const nextStep = (status: number | 'error'): 'connected' | 'retry' | 'wait-for-token' =>
  status === 200 ? 'connected' : status === 401 ? 'wait-for-token' : 'retry';
