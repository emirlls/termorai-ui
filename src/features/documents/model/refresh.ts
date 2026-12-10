/** How often a document that is still processing is read again when no live event will arrive for it. */
export const PROCESSING_POLL_MS = 4_000;

/**
 * Live events about a document reach only the user who uploaded its version, so everyone else (and the uploader
 * while the stream is down) polls a processing document instead.
 */
export const processingPollInterval = ({
  processing,
  liveConnected,
  uploadedByMe,
}: {
  processing: boolean;
  liveConnected: boolean;
  uploadedByMe: boolean;
}) => (processing && !(liveConnected && uploadedByMe) ? PROCESSING_POLL_MS : false);
