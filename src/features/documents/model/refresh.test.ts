import { describe, expect, it } from 'vitest';
import { PROCESSING_POLL_MS, processingPollInterval } from './refresh';

describe('processingPollInterval', () => {
  it('relies on live events for the uploader while the stream is open', () => {
    expect(processingPollInterval({ processing: true, liveConnected: true, uploadedByMe: true })).toBe(false);
  });

  it('polls for other members and while the stream is down', () => {
    expect(processingPollInterval({ processing: true, liveConnected: true, uploadedByMe: false })).toBe(
      PROCESSING_POLL_MS,
    );
    expect(processingPollInterval({ processing: true, liveConnected: false, uploadedByMe: true })).toBe(
      PROCESSING_POLL_MS,
    );
  });

  it('stops once the document settled', () => {
    expect(processingPollInterval({ processing: false, liveConnected: false, uploadedByMe: false })).toBe(
      false,
    );
  });
});
