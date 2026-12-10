const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

const isHexColor = (value: string | null | undefined): value is string => !!value && HEX_PATTERN.test(value);

const toRgb = (hex: string) => {
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
};

/** Perceived brightness of a hex colour, 0 (black) to 1 (white). */
const luminance = (hex: string) => {
  const { r, g, b } = toRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

/** Dark ink or white, whichever reads better on the given background. */
export const readableTextColor = (background: string | null | undefined) => {
  if (!isHexColor(background)) return '#ffffff';
  return luminance(background) > 0.6 ? '#17211f' : '#ffffff';
};

/** Muted, distinguishable tones that sit well next to the ledger-green brand colour. */
const PALETTE = ['#1d4f47', '#0f8a7e', '#c27a12', '#b4405b', '#6b4fd1', '#2f7fb8', '#4f7a28', '#8a5a2b'];

/** Stable color for a name (avatars, placeholders). */
export const colorFromString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length]!;
};

export const initials = (name: string, max = 2) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => part[0]!.toLocaleUpperCase('tr'))
    .join('') || '?';
