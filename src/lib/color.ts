export interface LCh {
  l: number;
  c: number;
  h: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

const Xn = 0.95047;
const Yn = 1.0;
const Zn = 1.08883;

const EPS = 216 / 24389;
const KAPPA = 24389 / 27;

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function fLab(t: number): number {
  return t > EPS ? Math.cbrt(t) : (KAPPA * t + 16) / 116;
}

function fLabInv(t: number): number {
  const t3 = t * t * t;
  return t3 > EPS ? t3 : (116 * t - 16) / KAPPA;
}

export function srgbToLab(r: number, g: number, b: number): [number, number, number] {
  const rl = srgbToLinear(r);
  const gl = srgbToLinear(g);
  const bl = srgbToLinear(b);

  const x = (0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl) / Xn;
  const y = (0.2126729 * rl + 0.7151522 * gl + 0.072175 * bl) / Yn;
  const z = (0.0193339 * rl + 0.119192 * gl + 0.9503041 * bl) / Zn;

  const fx = fLab(x);
  const fy = fLab(y);
  const fz = fLab(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labToLinearSrgb(l: number, a: number, b: number): [number, number, number] {
  const fy = (l + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;

  const xr = fLabInv(fx);
  const yr = fLabInv(fy);
  const zr = fLabInv(fz);

  const x = xr * Xn;
  const y = yr * Yn;
  const z = zr * Zn;

  const rl = 3.2404542 * x - 1.5371385 * y - 0.4985314 * z;
  const gl = -0.969266 * x + 1.8760108 * y + 0.041556 * z;
  const bl = 0.0556434 * x - 0.2040259 * y + 1.0572252 * z;

  return [rl, gl, bl];
}

export function lchToSrgb(l: number, c: number, h: number): RGB {
  const rad = (h * Math.PI) / 180;
  const a = Math.cos(rad) * c;
  const b = Math.sin(rad) * c;
  const [rl, gl, bl] = labToLinearSrgb(l, a, b);
  return {
    r: linearToSrgb(rl),
    g: linearToSrgb(gl),
    b: linearToSrgb(bl),
  };
}

export function inGamut(rgb: RGB, tol = 0): boolean {
  return (
    rgb.r >= -tol && rgb.r <= 1 + tol && rgb.g >= -tol && rgb.g <= 1 + tol && rgb.b >= -tol && rgb.b <= 1 + tol
  );
}

export function gamutMapChroma(l: number, c: number, h: number): { c: number; clipped: boolean } {
  if (inGamut(lchToSrgb(l, c, h))) return { c, clipped: false };
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(lchToSrgb(l, mid, h))) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return { c: lo, clipped: true };
}

const MAX_CHROMA = 115;

export function clampLch(l: number, c: number, h: number): LCh {
  const lc = Math.min(100, Math.max(0, l));
  const { c: cm } = gamutMapChroma(lc, Math.min(MAX_CHROMA, Math.max(0, c)), ((h % 360) + 360) % 360);
  return { l: lc, c: cm, h: ((h % 360) + 360) % 360 };
}

export function rgbToCss(rgb: RGB): string {
  const q = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `rgb(${q(rgb.r)}, ${q(rgb.g)}, ${q(rgb.b)})`;
}

export function rgbToHex(rgb: RGB): string {
  const q = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `#${[q(rgb.r), q(rgb.g), q(rgb.b)].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function hexToRgb(hex: string): RGB | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

export function srgbToLch(r: number, g: number, b: number): LCh {
  const [ll, aa, bb] = srgbToLab(r, g, b);
  const c = Math.hypot(aa, bb);
  let h = (Math.atan2(bb, aa) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: ll, c, h };
}

export function lchToHex(l: number, c: number, h: number): string {
  const { c: cm } = gamutMapChroma(l, Math.min(c, 140), h);
  return rgbToHex(lchToSrgb(l, cm, h));
}

export function relativeLuminance(rgb: RGB): number {
  return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
}

export function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export type HarmonyName = "complementary" | "analogous" | "triadic" | "split-complementary" | "tetradic";

export const HARMONIES: Record<HarmonyName, { label: string; offsets: number[] }> = {
  complementary: { label: "Complementary", offsets: [0, 180] },
  analogous: { label: "Analogous", offsets: [-30, 0, 30] },
  triadic: { label: "Triadic", offsets: [0, 120, 240] },
  "split-complementary": { label: "Split Comp.", offsets: [0, 150, 210] },
  tetradic: { label: "Tetradic", offsets: [0, 90, 180, 270] },
};
