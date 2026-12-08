#!/usr/bin/env bash
set -euo pipefail

echo "Creating color-sphere-explorer..."
mkdir -p color-sphere-explorer/src/components color-sphere-explorer/src/lib color-sphere-explorer/src/store color-sphere-explorer/public
cd color-sphere-explorer

cat > package.json <<'EOF_0_PACKAGE_JSON'
{
  "name": "color-sphere-explorer",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "typecheck": "tsc -p tsconfig.json --noEmit"
  },
  "dependencies": {
    "@radix-ui/react-slider": "^1.3.6",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-toast": "^1.2.15",
    "@radix-ui/react-tooltip": "^1.2.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "framer-motion": "^12.23.0",
    "lucide-react": "^0.545.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "tailwind-merge": "^3.3.1",
    "zustand": "^5.0.11"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.0",
    "@types/node": "^22.10.0",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.7.2",
    "vite": "^6.0.7"
  }
}
EOF_0_PACKAGE_JSON

cat > vite.config.ts <<'EOF_1_VITE_CONFIG_TS'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const port = Number(process.env.PORT ?? 5173);

export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    outDir: "dist/public",
    emptyOutDir: true,
  },
  server: {
    port,
    host: true,
  },
  preview: {
    port,
    host: true,
  },
});
EOF_1_VITE_CONFIG_TS

cat > tsconfig.json <<'EOF_2_TSCONFIG_JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["node", "vite/client"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src", "vite.config.ts"]
}
EOF_2_TSCONFIG_JSON

cat > index.html <<'EOF_3_INDEX_HTML'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <title>Color Sphere Explorer</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF_3_INDEX_HTML

cat > .gitignore <<'EOF_4__GITIGNORE'
node_modules
dist
.preview
EOF_4__GITIGNORE

cat > public/favicon.svg <<'EOF_5_FAVICON_SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <defs>
    <radialGradient id="g" cx="0.4" cy="0.35" r="0.9">
      <stop offset="0" stop-color="#b8b0ff"/>
      <stop offset="0.5" stop-color="#7c6cff"/>
      <stop offset="1" stop-color="#2a2050"/>
    </radialGradient>
  </defs>
  <circle cx="16" cy="16" r="14" fill="url(#g)" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1"/>
  <ellipse cx="16" cy="16" rx="14" ry="5.5" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1"/>
  <ellipse cx="16" cy="16" rx="5.5" ry="14" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1"/>
</svg>
EOF_5_FAVICON_SVG

cat > src/main.tsx <<'EOF_6_MAIN_TSX'
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
EOF_6_MAIN_TSX

cat > src/index.css <<'EOF_7_INDEX_CSS'
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --color-void: #06060c;
  --color-panel: #0c0d18;
  --color-edge: #23243a;
  --color-glow: #7c6cff;
  --color-mist: #9a9cb8;
}

html,
body,
#root {
  height: 100%;
}

body {
  margin: 0;
  background-color: var(--color-void);
  color: #e6e7f2;
  font-family: var(--font-sans);
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

.app-bg {
  background-color: #06060c;
  background-image:
    radial-gradient(ellipse 90% 60% at 50% 12%, rgba(96, 76, 210, 0.2), transparent 65%),
    radial-gradient(ellipse 70% 55% at 12% 92%, rgba(38, 68, 165, 0.17), transparent 60%),
    linear-gradient(rgba(124, 108, 255, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124, 108, 255, 0.055) 1px, transparent 1px);
  background-size: auto, auto, 64px 64px, 64px 64px;
}

.glass {
  background: rgba(12, 13, 24, 0.72);
  border: 1px solid rgba(124, 108, 255, 0.18);
  backdrop-filter: blur(14px);
}

.readout {
  font-variant-numeric: tabular-nums;
}

input[type="text"],
input[type="number"] {
  outline: none;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-thumb {
  background: #2a2b45;
  border-radius: 4px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
EOF_7_INDEX_CSS

cat > src/App.tsx <<'EOF_8_APP_TSX'
import { motion } from "framer-motion";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { MousePointerClick, RotateCcw } from "lucide-react";
import ColorSphere from "@/components/ColorSphere";
import ControlPanel from "@/components/ControlPanel";
import PaletteBar from "@/components/PaletteBar";
import { ToastProvider, useToast } from "@/components/Toast";
import { Tooltip } from "@/components/Tooltip";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";

function Shell() {
  const setSpin = useColorStore((s) => s.setSpin);
  const setPitch = useColorStore((s) => s.setPitch);
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const notify = useToast();

  const resetView = () => {
    setSpin(0);
    setPitch(22);
    notify("View reset — hue 0° facing front");
  };

  return (
    <div className="app-bg flex h-full w-full flex-col gap-4 p-5">
      <header className="flex shrink-0 items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Color Sphere Explorer
          </h1>
          <p className="text-xs text-mist">
            Perceptually uniform CIELCH color space — lightness is the vertical axis, chroma the
            radius, hue the longitude
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-edge bg-black/40 px-3 py-2">
            <span
              className="h-6 w-6 rounded-md border border-white/25"
              style={{ background: lchToHex(l, c, h) }}
            />
            <span className="readout text-sm font-bold text-white">{lchToHex(l, c, h)}</span>
          </div>
          <Tooltip label="Reset sphere orientation">
            <button
              onClick={resetView}
              className="flex items-center gap-2 rounded-xl border border-edge bg-white/[0.04] px-3 py-2 text-sm font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
            >
              <RotateCcw size={15} />
              Reset view
            </button>
          </Tooltip>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 gap-4">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="glass relative flex min-w-0 flex-1 flex-col rounded-2xl p-4"
        >
          <div className="min-h-0 flex-1">
            <ColorSphere />
          </div>
          <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-edge bg-black/60 px-4 py-1.5 text-xs text-mist">
            <MousePointerClick size={13} className="text-glow" />
            Drag to rotate the gamut sphere · Click to pick a color
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
          className="glass w-[360px] shrink-0 rounded-2xl p-4"
        >
          <ControlPanel />
        </motion.aside>
      </main>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.18, ease: "easeOut" }}
        className="shrink-0"
      >
        <PaletteBar />
      </motion.div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <TooltipPrimitive.Provider delayDuration={200}>
        <Shell />
      </TooltipPrimitive.Provider>
    </ToastProvider>
  );
}
EOF_8_APP_TSX

cat > src/lib/color.ts <<'EOF_9_COLOR_TS'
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
EOF_9_COLOR_TS

cat > src/lib/utils.ts <<'EOF_10_UTILS_TS'
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
EOF_10_UTILS_TS

cat > src/store/colorStore.ts <<'EOF_11_COLORSTORE_TS'
import { create } from "zustand";
import { clampLch, gamutMapChroma, type HarmonyName } from "@/lib/color";

export interface PaletteEntry {
  id: string;
  l: number;
  c: number;
  h: number;
}

interface ColorState {
  l: number;
  c: number;
  h: number;
  spin: number;
  pitch: number;
  harmony: HarmonyName;
  palette: PaletteEntry[];
  addToPalette: () => void;
  addManyToPalette: (colors: Array<{ l: number; c: number; h: number }>) => void;
  removeFromPalette: (id: string) => void;
  clearPalette: () => void;
  setColor: (l: number, c: number, h: number) => void;
  setSpin: (spin: number) => void;
  setPitch: (pitch: number) => void;
  setHarmony: (harmony: HarmonyName) => void;
}

let idCounter = 0;
const nextId = () => `sw-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

export const useColorStore = create<ColorState>((set, get) => ({
  l: 55,
  c: 70,
  h: 260,
  spin: 170,
  pitch: 22,
  harmony: "complementary",
  palette: [],

  setColor: (l, c, h) => {
    const mapped = clampLch(l, c, h);
    set({ l: mapped.l, c: mapped.c, h: mapped.h });
  },
  setSpin: (spin) => set({ spin }),
  setPitch: (pitch) => set({ pitch: Math.min(75, Math.max(-75, pitch)) }),
  setHarmony: (harmony) => set({ harmony }),

  addToPalette: () => {
    const { l, c, h, palette } = get();
    const { c: cm } = gamutMapChroma(l, c, h);
    set({ palette: [...palette, { id: nextId(), l, c: cm, h }] });
  },
  addManyToPalette: (colors) => {
    const { palette } = get();
    const entries = colors.map(({ l, c, h }) => {
      const { c: cm } = gamutMapChroma(l, c, h);
      return { id: nextId(), l, c: cm, h };
    });
    set({ palette: [...palette, ...entries] });
  },
  removeFromPalette: (id) => set((s) => ({ palette: s.palette.filter((p) => p.id !== id) })),
  clearPalette: () => set({ palette: [] }),
}));
EOF_11_COLORSTORE_TS

cat > src/components/ColorSphere.tsx <<'EOF_12_COLORSPHERE_TSX'
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useColorStore } from "@/store/colorStore";
import { linearToSrgb, lchToHex, type LCh } from "@/lib/color";

const SIZE = 480;
const MAXC = 115;
const DEG = Math.PI / 180;
const EPS = 216 / 24389;
const KAPPA = 24389 / 27;

const G_N = 2048;
const G_LUT = new Float32Array(G_N + 1);
for (let i = 0; i <= G_N; i++) G_LUT[i] = linearToSrgb(i / G_N);

function gamma(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 255;
  const t = x * G_N;
  const i = t | 0;
  const f = t - i;
  return (G_LUT[i] + (G_LUT[i + 1] - G_LUT[i]) * f) * 255;
}

const L_STEP = 2;
const H_STEP = 2;
const L_N = 51;
const H_N = 181;

const MAXC_TABLE = (() => {
  const table = new Float32Array(L_N * H_N);
  const probe = { r: 0, g: 0, b: 0 };
  const inGamut = (l: number, c: number, hDeg: number) => {
    const hr = hDeg * DEG;
    const a = Math.cos(hr) * c;
    const b = Math.sin(hr) * c;
    const fy = (l + 16) / 116;
    const fx = fy + a / 500;
    const fz = fy - b / 200;
    const finv = (t: number) => {
      const t3 = t * t * t;
      return t3 > EPS ? t3 : (116 * t - 16) / KAPPA;
    };
    const xr = finv(fx) * 0.95047;
    const yr = finv(fy);
    const zr = finv(fz) * 1.08883;
    const rl = 3.2404542 * xr - 1.5371385 * yr - 0.4985314 * zr;
    const gl = -0.969266 * xr + 1.8760108 * yr + 0.041556 * zr;
    const bl = 0.0556434 * xr - 0.2040259 * yr + 1.0572252 * zr;
    probe.r = rl;
    probe.g = gl;
    probe.b = bl;
    return rl >= 0 && rl <= 1 && gl >= 0 && gl <= 1 && bl >= 0 && bl <= 1;
  };
  for (let li = 0; li < L_N; li++) {
    const l = li * L_STEP;
    for (let hi = 0; hi < H_N; hi++) {
      const h = (hi * H_STEP) % 360;
      let lo = 0;
      let up = 140;
      if (inGamut(l, up, h)) {
        lo = up;
      } else {
        for (let k = 0; k < 16; k++) {
          const mid = (lo + up) / 2;
          if (inGamut(l, mid, h)) lo = mid;
          else up = mid;
        }
      }
      table[li * H_N + hi] = lo;
    }
  }
  return table;
})();

function sampleMaxC(l: number, h: number): number {
  const lf = Math.min(L_N - 1, Math.max(0, l / L_STEP));
  const hf = (((h % 360) + 360) % 360) / H_STEP;
  const li0 = Math.min(L_N - 2, Math.floor(lf));
  const li1 = li0 + 1;
  const hi0 = Math.floor(hf) % H_N;
  const hi1 = (hi0 + 1) % H_N;
  const tl = lf - li0;
  const th = hf - Math.floor(hf);
  const a = MAXC_TABLE[li0 * H_N + hi0];
  const b = MAXC_TABLE[li0 * H_N + hi1];
  const c = MAXC_TABLE[li1 * H_N + hi0];
  const d = MAXC_TABLE[li1 * H_N + hi1];
  return (a + (b - a) * th) * (1 - tl) + (c + (d - c) * th) * tl;
}

function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function pixelToLch(u: number, v: number, spin: number, pitch: number): LCh | null {
  const d2 = u * u + v * v;
  if (d2 > 1) return null;
  const w = Math.sqrt(1 - d2);
  const cp = Math.cos(pitch * DEG);
  const sp = Math.sin(pitch * DEG);
  const Yv = -v;
  const Zv = w;
  const y = Yv * cp + Zv * sp;
  const z = -Yv * sp + Zv * cp;
  const l = 50 * (1 + y);
  const c = MAXC * Math.sqrt(u * u + z * z);
  const h = normalizeHue(Math.atan2(z, u) / DEG + spin);
  return { l, c, h };
}

interface HoverInfo {
  lch: LCh;
  x: number;
  y: number;
  hex: string;
}

export default function ColorSphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<ImageData | null>(null);
  const dragRef = useRef<{ id: number; startX: number; startY: number; lastX: number; lastY: number; moved: boolean } | null>(null);
  const rafRef = useRef(0);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const spin = useColorStore((s) => s.spin);
  const pitch = useColorStore((s) => s.pitch);

  const geo = useMemo(() => {
    const n = SIZE * SIZE;
    const U = new Float32Array(n);
    const V = new Float32Array(n);
    const W = new Float32Array(n);
    const A = new Uint8ClampedArray(n);
    const center = (SIZE - 1) / 2;
    const R = SIZE / 2 - 2;
    for (let py = 0; py < SIZE; py++) {
      for (let px = 0; px < SIZE; px++) {
        const i = py * SIZE + px;
        const u = (px - center) / R;
        const v = (py - center) / R;
        const d2 = u * u + v * v;
        if (d2 > 1) {
          W[i] = -1;
          continue;
        }
        U[i] = u;
        V[i] = v;
        W[i] = Math.sqrt(1 - d2);
        const edge = ((1 - Math.sqrt(d2)) * R) / 1.2;
        A[i] = edge >= 1 ? 255 : edge * 255;
      }
    }
    return { U, V, W, A, R, center };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (!imgRef.current) imgRef.current = ctx.createImageData(SIZE, SIZE);
    const img = imgRef.current;
    const data = img.data;
    const { U, V, W, A, R, center } = geo;

    const spinN = normalizeHue(spin);
    const cp = Math.cos(pitch * DEG);
    const sp = Math.sin(pitch * DEG);

    for (let i = 0, n = SIZE * SIZE; i < n; i++) {
      const w = W[i];
      if (w < 0) continue;
      const u = U[i];
      const v = V[i];
      const Yv = -v;
      const Zv = w;
      const y = Yv * cp + Zv * sp;
      const z = -Yv * sp + Zv * cp;
      const li = 50 * (1 + y);
      const ci = MAXC * Math.sqrt(u * u + z * z);
      const hi = normalizeHue(Math.atan2(z, u) / DEG + spinN);
      const cm = sampleMaxC(li, hi);
      const cc = ci < cm ? ci : cm;
      const hr = hi * DEG;
      const a = Math.cos(hr) * cc;
      const b = Math.sin(hr) * cc;
      const fy = (li + 16) / 116;
      const fx = fy + a / 500;
      const fz = fy - b / 200;
      const xr0 = fx * fx * fx;
      const yr0 = fy * fy * fy;
      const zr0 = fz * fz * fz;
      const xr = (xr0 > EPS ? xr0 : (116 * fx - 16) / KAPPA) * 0.95047;
      const yr = yr0 > EPS ? yr0 : (116 * fy - 16) / KAPPA;
      const zr = (zr0 > EPS ? zr0 : (116 * fz - 16) / KAPPA) * 1.08883;
      const o = i * 4;
      data[o] = gamma(3.2404542 * xr - 1.5371385 * yr - 0.4985314 * zr);
      data[o + 1] = gamma(-0.969266 * xr + 1.8760108 * yr + 0.041556 * zr);
      data[o + 2] = gamma(0.0556434 * xr - 0.2040259 * yr + 1.0572252 * zr);
      data[o + 3] = A[i];
    }
    ctx.putImageData(img, 0, 0);

    const project = (x: number, y: number, z: number) => {
      const Yv = y * cp - z * sp;
      const Zv = y * sp + z * cp;
      return { sx: center + x * R, sy: center - Yv * R, front: Zv >= 0 };
    };

    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.arc(center, center, R + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    const drawPolyline = (points: Array<{ x: number; y: number; z: number }>, style: string) => {
      ctx.strokeStyle = style;
      ctx.beginPath();
      let open = false;
      for (const p of points) {
        const q = project(p.x, p.y, p.z);
        if (q.front) {
          if (open) ctx.lineTo(q.sx, q.sy);
          else {
            ctx.moveTo(q.sx, q.sy);
            open = true;
          }
        } else {
          open = false;
        }
      }
      ctx.stroke();
    };

    const equator: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * Math.PI * 2;
      equator.push({ x: Math.cos(t), y: 0, z: Math.sin(t) });
    }
    drawPolyline(equator, "rgba(255,255,255,0.14)");

    const meridianPhi = (h - spinN) * DEG;
    const meridian: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 64; k++) {
      const yy = -1 + (2 * k) / 64;
      const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
      meridian.push({ x: Math.cos(meridianPhi) * rr, y: yy, z: Math.sin(meridianPhi) * rr });
    }
    drawPolyline(meridian, "rgba(255,255,255,0.20)");

    const axis: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 32; k++) {
      const yy = -1 + (2 * k) / 32;
      axis.push({ x: 0, y: yy, z: 0 });
    }
    drawPolyline(axis, "rgba(255,255,255,0.10)");

    const my = l / 50 - 1;
    const mr = Math.min(1, c / MAXC);
    const mphi = (h - spinN) * DEG;
    const m = project(Math.cos(mphi) * mr, my, Math.sin(mphi) * mr);
    if (m.front) {
      ctx.beginPath();
      ctx.arc(m.sx, m.sy, 10, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,0,0,0.65)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.sx, m.sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = lchToHex(l, c, h);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [geo, spin, pitch, l, c, h]);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  const toLocal = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / rect.width) * SIZE;
    const by = ((clientY - rect.top) / rect.height) * SIZE;
    return {
      u: (bx - geo.center) / geo.R,
      v: (by - geo.center) / geo.R,
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
    setHover(null);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 4) drag.moved = true;
      if (drag.moved) {
        const st = useColorStore.getState();
        st.setSpin(st.spin + dx * 0.45);
        st.setPitch(st.pitch + dy * 0.3);
      }
      return;
    }
    const local = toLocal(e.clientX, e.clientY);
    if (!local) return;
    const st = useColorStore.getState();
    const picked = pixelToLch(local.u, local.v, st.spin, st.pitch);
    if (picked) {
      setHover({ lch: picked, x: local.x, y: local.y, hex: lchToHex(picked.l, picked.c, picked.h) });
    } else {
      setHover(null);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    dragRef.current = null;
    canvasRef.current?.releasePointerCapture(e.pointerId);
    if (drag.moved) return;
    const local = toLocal(e.clientX, e.clientY);
    if (!local) return;
    const st = useColorStore.getState();
    const picked = pixelToLch(local.u, local.v, st.spin, st.pitch);
    if (picked) st.setColor(picked.l, picked.c, picked.h);
  };

  const onPointerLeave = () => {
    if (!dragRef.current) setHover(null);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative aspect-square max-h-full w-auto max-w-full"
      >
        <div
          className="absolute inset-0 rounded-full opacity-70 blur-2xl"
          style={{ background: `radial-gradient(circle, ${lchToHex(l, c, h)}44 0%, transparent 70%)` }}
        />
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="relative h-full w-full cursor-crosshair touch-none select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
        />
        <AnimatePresence>
          {hover && (
            <motion.div
              key="hover-chip"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute z-10"
              style={{ left: hover.x, top: hover.y }}
            >
              <div className="glass flex -translate-x-1/2 -translate-y-[130%] items-center gap-2 rounded-lg px-2.5 py-1.5 shadow-lg">
                <span
                  className="h-4 w-4 rounded border border-white/30"
                  style={{ background: hover.hex }}
                />
                <span className="readout text-xs font-semibold text-white">{hover.hex}</span>
                <span className="readout text-[10px] text-mist">
                  L{hover.lch.l.toFixed(0)} C{hover.lch.c.toFixed(0)} h{hover.lch.h.toFixed(0)}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
EOF_12_COLORSPHERE_TSX

cat > src/components/ControlPanel.tsx <<'EOF_13_CONTROLPANEL_TSX'
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import * as SliderPrimitive from "@radix-ui/react-slider";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Check, Copy, Plus } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { contrastRatio, HARMONIES, hexToRgb, lchToHex, rgbToHex, srgbToLch, type HarmonyName } from "@/lib/color";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";
import { cn } from "@/lib/utils";

const MAXC = 115;

function gradientFor(axis: "l" | "c" | "h", l: number, c: number, h: number): string {
  const steps = 14;
  const stops: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const l2 = axis === "l" ? t * 100 : l;
    const c2 = axis === "c" ? t * MAXC : c;
    const h2 = axis === "h" ? t * 360 : h;
    stops.push(`${lchToHex(l2, c2, h2)} ${(t * 100).toFixed(1)}%`);
  }
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

function LchSlider(props: {
  label: string;
  value: number;
  max: number;
  gradient: string;
  thumbColor: string;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-mist">{props.label}</span>
        <span className="readout text-xs font-semibold text-white">{props.format(props.value)}</span>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        value={[props.value]}
        max={props.max}
        min={0}
        step={1}
        aria-label={props.label}
        onValueChange={(v) => props.onChange(v[0])}
      >
        <SliderPrimitive.Track
          className="relative h-2.5 w-full grow overflow-hidden rounded-full border border-white/10"
          style={{ background: props.gradient }}
        />
        <SliderPrimitive.Thumb
          className="block h-5 w-5 cursor-grab rounded-full border-2 border-white shadow-lg shadow-black/60 outline-none transition-transform hover:scale-110 active:cursor-grabbing active:scale-95 focus-visible:ring-2 focus-visible:ring-glow"
          style={{ background: props.thumbColor }}
        />
      </SliderPrimitive.Root>
    </div>
  );
}

function ActionButton(props: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tooltip: string;
  copied?: boolean;
}) {
  return (
    <Tooltip label={props.tooltip}>
      <button
        onClick={props.onClick}
        className={cn(
          "flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all active:scale-[0.97]",
          props.copied
            ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300"
            : "border-edge bg-white/[0.04] text-white hover:border-glow/50 hover:bg-glow/15",
        )}
      >
        {props.icon}
        {props.label}
      </button>
    </Tooltip>
  );
}

function PickerPanel() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const setColor = useColorStore((s) => s.setColor);
  const addToPalette = useColorStore((s) => s.addToPalette);
  const notify = useToast();

  const [hexText, setHexText] = useState(lchToHex(l, c, h));
  const [copied, setCopied] = useState(false);

  const hex = lchToHex(l, c, h);
  const rgb = hexToRgb(hex);

  useEffect(() => {
    setHexText(hex);
  }, [hex]);

  const lGrad = useMemo(() => gradientFor("l", l, c, h), [l, c, h]);
  const cGrad = useMemo(() => gradientFor("c", l, c, h), [l, c, h]);
  const hGrad = useMemo(() => gradientFor("h", l, c, h), [l, c, h]);

  const commitHex = () => {
    const parsed = hexToRgb(hexText);
    if (parsed) {
      const lch = srgbToLch(parsed.r, parsed.g, parsed.b);
      setColor(lch.l, lch.c, lch.h);
    } else {
      setHexText(hex);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
      notify(`Copied ${hex}`, hex);
    } catch {
      notify(`Current color: ${hex}`, hex);
    }
  };

  const whiteContrast = rgb ? contrastRatio(rgb, { r: 1, g: 1, b: 1 }) : 0;
  const blackContrast = rgb ? contrastRatio(rgb, { r: 0, g: 0, b: 0 }) : 0;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-4">
        <div
          className="h-20 w-20 shrink-0 rounded-2xl border border-white/15 shadow-inner"
          style={{ background: hex }}
        />
        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={hexText}
            spellCheck={false}
            onChange={(e) => setHexText(e.target.value.toUpperCase())}
            onBlur={commitHex}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            className="readout w-full rounded-lg border border-edge bg-black/40 px-3 py-2 text-lg font-bold tracking-wide text-white transition-colors focus:border-glow"
          />
          <div className="readout flex gap-2 text-[11px] text-mist">
            <span className="rounded-md bg-white/5 px-2 py-1">
              L* {l.toFixed(1)}
            </span>
            <span className="rounded-md bg-white/5 px-2 py-1">C* {c.toFixed(1)}</span>
            <span className="rounded-md bg-white/5 px-2 py-1">h° {h.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        <LchSlider
          label="Lightness"
          value={Math.round(l)}
          max={100}
          gradient={lGrad}
          thumbColor={hex}
          format={(v) => `L* ${v}`}
          onChange={(v) => setColor(v, c, h)}
        />
        <LchSlider
          label="Chroma"
          value={Math.round(c)}
          max={MAXC}
          gradient={cGrad}
          thumbColor={hex}
          format={(v) => `C* ${v}`}
          onChange={(v) => setColor(l, v, h)}
        />
        <LchSlider
          label="Hue"
          value={Math.round(h)}
          max={359}
          gradient={hGrad}
          thumbColor={hex}
          format={(v) => `${v}°`}
          onChange={(v) => setColor(l, c, v)}
        />
      </div>

      <div className="flex gap-2">
        <ActionButton
          onClick={copy}
          copied={copied}
          tooltip="Copy hex value"
          label={copied ? "Copied" : "Copy"}
          icon={copied ? <Check size={15} /> : <Copy size={15} />}
        />
        <ActionButton
          onClick={() => {
            addToPalette();
            notify(`Added ${hex} to palette`, hex);
          }}
          tooltip="Add current color to palette"
          label="Add"
          icon={<Plus size={15} />}
        />
      </div>

      <div className="mt-auto space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">
          Contrast (WCAG)
        </div>
        <div className="flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-edge bg-black/30 px-3 py-2">
            <span className="h-4 w-4 rounded border border-white/25 bg-white" />
            <span className="readout text-xs text-white">{whiteContrast.toFixed(2)}:1</span>
            <span
              className={cn(
                "ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold",
                whiteContrast >= 4.5
                  ? "bg-emerald-400/15 text-emerald-300"
                  : "bg-amber-400/15 text-amber-300",
              )}
            >
              {whiteContrast >= 7 ? "AAA" : whiteContrast >= 4.5 ? "AA" : whiteContrast >= 3 ? "AA LG" : "FAIL"}
            </span>
          </div>
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-edge bg-black/30 px-3 py-2">
            <span className="h-4 w-4 rounded border border-white/25 bg-black" />
            <span className="readout text-xs text-white">{blackContrast.toFixed(2)}:1</span>
            <span
              className={cn(
                "ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold",
                blackContrast >= 4.5
                  ? "bg-emerald-400/15 text-emerald-300"
                  : "bg-amber-400/15 text-amber-300",
              )}
            >
              {blackContrast >= 7 ? "AAA" : blackContrast >= 4.5 ? "AA" : blackContrast >= 3 ? "AA LG" : "FAIL"}
            </span>
          </div>
        </div>
        {rgb && (
          <div className="readout text-center text-[11px] text-mist">
            sRGB {Math.round(rgb.r * 255)}, {Math.round(rgb.g * 255)}, {Math.round(rgb.b * 255)}
            {"  ·  "}
            {rgbToHex(rgb)}
          </div>
        )}
      </div>
    </div>
  );
}

export { PickerPanel };
export default function ControlPanel() {
  return (
    <TabsPrimitive.Root defaultValue="picker" className="flex h-full flex-col">
      <TabsPrimitive.List className="mb-4 grid shrink-0 grid-cols-2 gap-1 rounded-xl border border-edge bg-black/40 p-1">
        <TabsPrimitive.Trigger
          value="picker"
          className="rounded-lg px-3 py-2 text-sm font-semibold text-mist transition-colors data-[state=active]:bg-glow/25 data-[state=active]:text-white"
        >
          Picker
        </TabsPrimitive.Trigger>
        <TabsPrimitive.Trigger
          value="harmonies"
          className="rounded-lg px-3 py-2 text-sm font-semibold text-mist transition-colors data-[state=active]:bg-glow/25 data-[state=active]:text-white"
        >
          Harmonies
        </TabsPrimitive.Trigger>
      </TabsPrimitive.List>
      <TabsPrimitive.Content value="picker" className="min-h-0 flex-1 outline-none">
        <PickerPanel />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="harmonies" className="min-h-0 flex-1 outline-none">
        <HarmonyPanel />
      </TabsPrimitive.Content>
    </TabsPrimitive.Root>
  );
}

function HarmonyPanel() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const harmony = useColorStore((s) => s.harmony);
  const setHarmony = useColorStore((s) => s.setHarmony);
  const setColor = useColorStore((s) => s.setColor);
  const addManyToPalette = useColorStore((s) => s.addManyToPalette);
  const notify = useToast();

  const swatches = useMemo(() => {
    return (Object.entries(HARMONIES) as Array<[HarmonyName, { label: string; offsets: number[] }]>).map(
      ([name, def]) => ({
        name,
        label: def.label,
        colors: def.offsets.map((o) => {
          const hh = (((h + o) % 360) + 360) % 360;
          return { offset: o, hex: lchToHex(l, c, hh), l, c, h: hh };
        }),
      }),
    );
  }, [l, c, h]);

  const active = swatches.find((s) => s.name === harmony) ?? swatches[0];

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      <div className="flex flex-wrap gap-1.5">
        {swatches.map((s) => (
          <button
            key={s.name}
            onClick={() => setHarmony(s.name)}
            className={cn(
              "rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
              s.name === harmony
                ? "border-glow/60 bg-glow/20 text-white"
                : "border-edge bg-white/[0.03] text-mist hover:text-white",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2">
        {active.colors.map((sw) => (
          <motion.button
            layout
            key={`${sw.offset}-${sw.hex}`}
            onClick={() => setColor(sw.l, sw.c, sw.h)}
            className="group flex items-center gap-3 rounded-xl border border-edge bg-black/30 p-2 text-left transition-colors hover:border-glow/50"
          >
            <span
              className="h-11 w-11 shrink-0 rounded-lg border border-white/15"
              style={{ background: sw.hex }}
            />
            <span className="min-w-0">
              <span className="readout block text-sm font-bold text-white">{sw.hex}</span>
              <span className="readout block text-[11px] text-mist">
                L* {sw.l.toFixed(0)} · C* {sw.c.toFixed(0)} · h° {sw.h.toFixed(0)}
              </span>
            </span>
            <span className="readout ml-auto rounded-md bg-white/5 px-2 py-1 text-[10px] font-semibold text-mist group-hover:text-white">
              {sw.offset === 0 ? "base" : `${sw.offset > 0 ? "+" : ""}${sw.offset}°`}
            </span>
          </motion.button>
        ))}
      </div>

      <button
        onClick={() => {
          addManyToPalette(active.colors.map((sw) => ({ l: sw.l, c: sw.c, h: sw.h })));
          notify(`Added ${active.label.toLowerCase()} palette (${active.colors.length})`, active.colors[0].hex);
        }}
        className="mt-auto rounded-xl border border-edge bg-white/[0.04] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
      >
        Add all to palette
      </button>
    </div>
  );
}
EOF_13_CONTROLPANEL_TSX

cat > src/components/Toast.tsx <<'EOF_14_TOAST_TSX'
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

interface ToastMsg {
  id: number;
  title: string;
  swatch?: string;
}

const ToastCtx = createContext<(title: string, swatch?: string) => void>(() => {});

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const notify = useCallback((title: string, swatch?: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, title, swatch }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <ToastPrimitive.Provider swipeDirection="right">
        {toasts.map((t) => (
          <ToastPrimitive.Root key={t.id} duration={2600} className="z-50">
            <div className="glass flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl shadow-black/50">
              {t.swatch && (
                <span
                  className="h-5 w-5 shrink-0 rounded-md border border-white/25"
                  style={{ background: t.swatch }}
                />
              )}
              <ToastPrimitive.Title className="text-sm font-medium text-white">
                {t.title}
              </ToastPrimitive.Title>
            </div>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-6 right-6 z-50 flex w-72 flex-col gap-2 outline-none" />
      </ToastPrimitive.Provider>
    </ToastCtx.Provider>
  );
}
EOF_14_TOAST_TSX

cat > src/components/Tooltip.tsx <<'EOF_15_TOOLTIP_TSX'
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ReactNode } from "react";

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={250}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={6}
            className="glass z-50 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white shadow-xl"
          >
            {label}
            <TooltipPrimitive.Arrow className="fill-[#23243a]" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
EOF_15_TOOLTIP_TSX

cat > src/components/PaletteBar.tsx <<'EOF_16_PALETTEBAR_TSX'
import { AnimatePresence, motion } from "framer-motion";
import { Braces, Trash2, X } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";

export default function PaletteBar() {
  const palette = useColorStore((s) => s.palette);
  const removeFromPalette = useColorStore((s) => s.removeFromPalette);
  const clearPalette = useColorStore((s) => s.clearPalette);
  const setColor = useColorStore((s) => s.setColor);
  const notify = useToast();

  const copyCss = async () => {
    const lines = palette.map((p, i) => `  --color-${i + 1}: ${lchToHex(p.l, p.c, p.h)};`);
    const css = `:root {\n${lines.join("\n")}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      notify(`Copied ${palette.length} CSS variables`);
    } catch {
      notify("Clipboard unavailable in this browser");
    }
  };

  return (
    <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-mist">
        Palette
        <span className="readout ml-1.5 text-white">{palette.length}</span>
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {palette.map((p) => {
            const hex = lchToHex(p.l, p.c, p.h);
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
                className="group relative"
              >
                <Tooltip label={`${hex} — click to select`}>
                  <button
                    onClick={() => setColor(p.l, p.c, p.h)}
                    className="h-9 w-9 rounded-lg border border-white/20 transition-transform hover:scale-110"
                    style={{ background: hex }}
                  />
                </Tooltip>
                <button
                  onClick={() => removeFromPalette(p.id)}
                  className="absolute -right-1.5 -top-1.5 hidden h-4 w-4 items-center justify-center rounded-full border border-white/30 bg-black text-white group-hover:flex"
                  aria-label="Remove swatch"
                >
                  <X size={10} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {palette.length === 0 && (
          <span className="text-xs text-mist">
            Pick colors on the sphere and press Add to build a palette
          </span>
        )}
      </div>
      {palette.length > 0 && (
        <div className="flex shrink-0 gap-2">
          <Tooltip label="Copy as CSS variables">
            <button
              onClick={copyCss}
              className="flex items-center gap-1.5 rounded-lg border border-edge bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
            >
              <Braces size={13} />
              CSS
            </button>
          </Tooltip>
          <Tooltip label="Clear palette">
            <button
              onClick={clearPalette}
              className="flex items-center rounded-lg border border-edge bg-white/[0.04] px-2.5 py-1.5 text-mist transition-colors hover:border-red-400/50 hover:text-red-300"
            >
              <Trash2 size={13} />
            </button>
          </Tooltip>
        </div>
      )}
    </div>
  );
}
EOF_16_PALETTEBAR_TSX

echo "\nDone. Next steps:"
echo "  npm install"
echo "  npm run dev"
