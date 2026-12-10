import { afterEach, describe, expect, it } from 'vitest';
import { useLiveStore } from '@/shared/live/liveStore';
import { pollWhile } from './polling';

const running = { state: { data: { running: true } } };
const interval = pollWhile((data: { running: boolean }) => data.running, 3000);

describe('pollWhile', () => {
  afterEach(() => useLiveStore.getState().setConnected(false));

  it('polls only while the stream is down', () => {
    expect(interval(running)).toBe(3000);
    useLiveStore.getState().setConnected(true);
    expect(interval(running)).toBe(false);
  });

  it('stops once the item settled', () => {
    expect(interval({ state: { data: { running: false } } })).toBe(false);
  });
});
