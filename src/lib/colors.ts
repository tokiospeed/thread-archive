export const PALETTE = {
  paper: '#F2EFE5',
  parchment: '#EAE5D8',
  blush: '#E8D4CC',
  sage: '#DCE4D4',
  terracotta: '#B98275',
  blue: '#A6B8BD',
  gold: '#B6A47B',
  charcoal: '#20201D',
  cream: '#F1EBDD',
} as const;

export type PaletteKey = keyof typeof PALETTE;

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const int = parseInt(full, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

export function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
