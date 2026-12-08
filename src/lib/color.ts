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

export const MAXC = 115;

export function clampLch(l: number, c: number, h: number): LCh {
  const lc = Math.min(100, Math.max(0, l));
  const { c: cm } = gamutMapChroma(lc, Math.min(MAXC, Math.max(0, c)), ((h % 360) + 360) % 360);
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

export type Hsl = { h: number; s: number; l: number };

export function rgbToHsl(r: number, g: number, b: number): Hsl {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d > 1e-9) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h, s, l };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = ((((h % 360) + 360) % 360) / 60) % 6;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  return { r: r + m, g: g + m, b: b + m };
}

export type Oklab = { L: number; a: number; b: number };

export function srgbToOklab(r: number, g: number, b: number): Oklab {
  const rl = srgbToLinear(r);
  const gl = srgbToLinear(g);
  const bl = srgbToLinear(b);
  const l_ = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
  const m_ = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
  const s_ = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);
  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

export function oklabToSrgb(o: Oklab): RGB {
  const l_ = o.L + 0.3963377774 * o.a + 0.2158037573 * o.b;
  const m_ = o.L - 0.1055613458 * o.a - 0.0638541728 * o.b;
  const s_ = o.L - 0.0894841775 * o.a - 1.291485548 * o.b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return {
    r: linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

export function okGamutMap(L: number, a: number, b: number): { a: number; b: number } {
  if (inGamut(oklabToSrgb({ L, a, b }), 0.002)) return { a, b };
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklabToSrgb({ L, a: a * mid, b: b * mid }))) lo = mid;
    else hi = mid;
  }
  return { a: a * lo, b: b * lo };
}

export function clampRgb(rgb: RGB): RGB {
  return {
    r: Math.min(1, Math.max(0, rgb.r)),
    g: Math.min(1, Math.max(0, rgb.g)),
    b: Math.min(1, Math.max(0, rgb.b)),
  };
}

export function hueLerpShortest(h1: number, h2: number, t: number): number {
  const d = ((((h2 - h1) % 360) + 540) % 360) - 180;
  return (((h1 + d * t) % 360) + 360) % 360;
}
