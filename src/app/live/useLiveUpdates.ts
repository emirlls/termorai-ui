import { useQueryClient, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { onTokenRenewed, selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import { TERMORAI } from '@/shared/api/http';
import { env } from '@/shared/config/env';
import { LiveEventKind } from '@/shared/domain/enums';
import { useLiveStore } from '@/shared/live/liveStore';
import { startLiveConnection } from '@/shared/live/liveSession';
import { invalidationKeys, type LiveEvent } from './invalidation';

export type { LiveEvent };

const LIVE_URL = `${env.apiBaseUrl}${TERMORAI}/live`;
const WORK_FINISHED = 'work-finished';

const invalidate = (queryClient: QueryClient, keys: QueryKey[]) =>
  new Set(keys.map((key) => JSON.stringify(key))).forEach(
    (key) => void queryClient.invalidateQueries({ queryKey: JSON.parse(key) as unknown[] }),
  );

/**
 * Keeps the live stream open while signed in. The token goes in the Authorization header (fetch, not EventSource).
 * Each event reloads the queries it changes and is passed to `onEvent`. While the stream is down,
 * `pollWhile` polls again.
 */
export function useLiveUpdates(onEvent?: (event: LiveEvent) => void) {
  const queryClient = useQueryClient();
  const signedIn = useSessionStore(selectIsAuthenticated);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  });

  useEffect(() => {
    if (!signedIn) return;

    const everyKind = Object.values(LiveEventKind);
    const stop = startLiveConnection({
      url: LIVE_URL,
      getToken: () => tokenManager.getValidAccessToken(),
      refreshToken: (staleToken) => tokenManager.refresh(staleToken),
      onTokenRenewed,
      onEvent: (name, data) => {
        if (name !== WORK_FINISHED) return;
        const event = JSON.parse(data) as LiveEvent;
        invalidate(queryClient, invalidationKeys(event));
        onEventRef.current?.(event);
      },
      // Both ways everything is reloaded: on connect what finished in the gap; on a drop, so the screens'
      // `pollWhile` intervals are evaluated again and polling takes over.
      onConnectedChange: (connected) => {
        useLiveStore.getState().setConnected(connected);
        invalidate(
          queryClient,
          everyKind.flatMap((kind) => invalidationKeys({ kind })),
        );
      },
    });
    return () => {
      stop();
      useLiveStore.getState().setConnected(false);
    };
  }, [signedIn, queryClient]);
}
