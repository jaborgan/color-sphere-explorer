import {
  clampRgb,
  hexToRgb,
  hslToRgb,
  hueLerpShortest,
  lchToHex,
  okGamutMap,
  oklabToSrgb,
  rgbToHex,
  rgbToHsl,
  srgbToLab,
  srgbToLch,
  srgbToOklab,
  type LCh,
} from "./color";

export const STEP_OPTIONS = [3, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
export const SMOOTH_STOPS = 64;

export type InterpMode = "hsl" | "lab" | "oklch";

export const MODES: Array<{ id: InterpMode; label: string; hint: string }> = [
  { id: "hsl", label: "HSL", hint: "Traditional — linear 360° hue interpolation" },
  { id: "lab", label: "CIELAB", hint: "Perceptual lightness & chroma" },
  { id: "oklch", label: "OKLCH", hint: "Modern perceptual space" },
];

type Lab = [number, number, number];

function displayedLab(lch: LCh): Lab {
  const rgb = hexToRgb(lchToHex(lch.l, lch.c, lch.h));
  if (!rgb) return [lch.l, 0, 0];
  return srgbToLab(rgb.r, rgb.g, rgb.b);
}

function lerpLab(a: Lab, b: Lab, t: number): Lab {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function labToLch(lab: Lab): LCh {
  const c = Math.hypot(lab[1], lab[2]);
  const h = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
  return { l: lab[0], c, h };
}

export function mix(mode: InterpMode, a: LCh, b: LCh, t: number): { lch: LCh; hex: string } {
  if (mode === "hsl") {
    const rgbA = hexToRgb(lchToHex(a.l, a.c, a.h)) ?? { r: 0, g: 0, b: 0 };
    const rgbB = hexToRgb(lchToHex(b.l, b.c, b.h)) ?? { r: 1, g: 1, b: 1 };
    const hslA = rgbToHsl(rgbA.r, rgbA.g, rgbA.b);
    const hslB = rgbToHsl(rgbB.r, rgbB.g, rgbB.b);
    const h = hueLerpShortest(hslA.h, hslB.h, t);
    const rgb = hslToRgb(h, hslA.s + (hslB.s - hslA.s) * t, hslA.l + (hslB.l - hslA.l) * t);
    const clamped = clampRgb(rgb);
    const lch = srgbToLch(clamped.r, clamped.g, clamped.b);
    return { lch, hex: rgbToHex(clamped) };
  }
  if (mode === "oklch") {
    const rgbA = hexToRgb(lchToHex(a.l, a.c, a.h)) ?? { r: 0, g: 0, b: 0 };
    const rgbB = hexToRgb(lchToHex(b.l, b.c, b.h)) ?? { r: 1, g: 1, b: 1 };
    const okA = srgbToOklab(rgbA.r, rgbA.g, rgbA.b);
    const okB = srgbToOklab(rgbB.r, rgbB.g, rgbB.b);
    const L = okA.L + (okB.L - okA.L) * t;
    const cA = Math.hypot(okA.a, okA.b);
    const cB = Math.hypot(okB.a, okB.b);
    const C = cA + (cB - cA) * t;
    const hA = ((Math.atan2(okA.b, okA.a) * 180) / Math.PI + 360) % 360;
    const hB = ((Math.atan2(okB.b, okB.a) * 180) / Math.PI + 360) % 360;
    const h = hueLerpShortest(hA, hB, t);
    const rad = (h * Math.PI) / 180;
    const { a: oa, b: ob } = okGamutMap(L, C * Math.cos(rad), C * Math.sin(rad));
    const rgb = oklabToSrgb({ L, a: oa, b: ob });
    const clamped = clampRgb(rgb);
    const lch = srgbToLch(clamped.r, clamped.g, clamped.b);
    return { lch, hex: rgbToHex(clamped) };
  }
  const lch = labToLch(lerpLab(displayedLab(a), displayedLab(b), t));
  return { lch, hex: lchToHex(lch.l, lch.c, lch.h) };
}
