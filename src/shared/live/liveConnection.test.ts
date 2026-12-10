import { describe, expect, it } from 'vitest';
import { nextStep, reconnectDelay } from './liveConnection';

describe('reconnectDelay', () => {
  it('doubles from one second up to thirty', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map(reconnectDelay)).toEqual([1000, 2000, 4000, 8000, 16000, 30000, 30000]);
  });
});

describe('nextStep', () => {
  it('stops on 401 until resumed and retries other failures', () => {
    expect(nextStep(200)).toBe('connected');
    expect(nextStep(401)).toBe('wait-for-token');
    expect(nextStep(500)).toBe('retry');
    expect(nextStep('error')).toBe('retry');
  });
});
