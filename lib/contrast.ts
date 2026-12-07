export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const WHITE = "#FFFFFF";
export const BLACK = "#000000";

export function hexToRgb(hex: string): Rgb {
  const normalized = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Cor hexadecimal inválida: ${hex}`);
  }
  return {
    r: parseInt(normalized.slice(0, 2), 16),
    g: parseInt(normalized.slice(2, 4), 16),
    b: parseInt(normalized.slice(4, 6), 16),
  };
}

export function channelToLinear(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function contrastRatio(a: string, b: string): number {
  const luminanceA = relativeLuminance(a);
  const luminanceB = relativeLuminance(b);
  const lighter = Math.max(luminanceA, luminanceB);
  const darker = Math.min(luminanceA, luminanceB);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface RecommendedTextColor {
  color: string;
  ratio: number;
}

export function recommendedTextColor(background: string): RecommendedTextColor {
  const withWhite = contrastRatio(background, WHITE);
  const withBlack = contrastRatio(background, BLACK);
  return withWhite >= withBlack
    ? { color: WHITE, ratio: withWhite }
    : { color: BLACK, ratio: withBlack };
}
