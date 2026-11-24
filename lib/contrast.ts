// Cor de texto recomendada (EPP, seção 3.2.5; ESPECIFICACAO, seção 6.3).
// O cálculo é do código, nunca da IA: é exato e a IA pode errar conta.

export type TextColor = "#FFFFFF" | "#000000";

const HEX = /^#[0-9a-f]{6}$/i;

// Converte um canal de 0–255 da escala sRGB para linear.
function linearChannel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  if (!HEX.test(hex)) throw new Error(`Cor inválida: ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => linearChannel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// O produto das duas razões é 21, então a maior é sempre ≥ 4,58:1 (nível AA).
export function recommendedTextColor(background: string): TextColor {
  return contrastRatio(background, "#FFFFFF") >= contrastRatio(background, "#000000") ? "#FFFFFF" : "#000000";
}
