import { useLiveStore } from '@/shared/live/liveStore';

/**
 * AI work (document processing, assistant answers) runs in a queue on the server. While the live stream is
 * open its events reload the data; while it is down, this `refetchInterval` polls the item until it settled.
 */
export const pollWhile =
  <T>(isRunning: (data: T) => boolean, intervalMs = 2500) =>
  (query: { state: { data: T | undefined } }) =>
    !useLiveStore.getState().connected && query.state.data !== undefined && isRunning(query.state.data)
      ? intervalMs
      : false;
