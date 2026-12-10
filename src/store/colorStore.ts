import { create } from "zustand";
import { clampLch, gamutMapChroma, MAXC, type HarmonyName, type LCh } from "@/lib/color";
import type { InterpMode } from "@/lib/gradient";

export type TabName = "picker" | "harmonies" | "gradients" | "names" | "theme";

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
  tab: TabName;
  interpMode: InterpMode;
  gradEndB: LCh;
  gradFollowB: boolean;
  gradStepIdx: number;
  setTab: (tab: TabName) => void;
  setInterpMode: (mode: InterpMode) => void;
  setGradEndB: (endB: LCh) => void;
  setGradFollowB: (follow: boolean) => void;
  setGradStepIdx: (idx: number) => void;
  flyTo: (target: LCh) => void;
  addToPalette: () => void;
  addManyToPalette: (colors: Array<{ l: number; c: number; h: number }>) => void;
  removeFromPalette: (id: string) => void;
  clearPalette: () => void;
  setColor: (l: number, c: number, h: number) => void;
  selectColor: (l: number, c: number, h: number) => void;
  setSpin: (spin: number) => void;
  setPitch: (pitch: number) => void;
  setHarmony: (harmony: HarmonyName) => void;
}

let idCounter = 0;
const nextId = () => `sw-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;
let flyRaf = 0;

export const useColorStore = create<ColorState>((set, get) => ({
  l: 55,
  c: 70,
  h: 260,
  spin: 170,
  pitch: 22,
  harmony: "complementary",
  palette: [],
  tab: "picker",
  interpMode: "lab",
  gradEndB: { l: 50, c: 40, h: 80 },
  gradFollowB: true,
  gradStepIdx: 5,

  setTab: (tab) => set({ tab }),
  setInterpMode: (interpMode) => set({ interpMode }),
  setGradEndB: (gradEndB) => set({ gradEndB }),
  setGradFollowB: (gradFollowB) => set({ gradFollowB }),
  setGradStepIdx: (gradStepIdx) => set({ gradStepIdx }),
  flyTo: (target) => {
    const { spin, pitch } = get();
    const targetSpin = target.h - 90;
    const d = (((targetSpin - spin) % 360) + 540) % 360 - 180;
    const endSpin = spin + d;
    const y = target.l / 50 - 1;
    const r = Math.min(1, Math.max(0.06, target.c / MAXC));
    const endPitch = Math.min(75, Math.max(-75, (Math.atan2(y, r) * 180) / Math.PI));
    const startSpin = spin;
    const startPitch = pitch;
    const duration = 950;
    const t0 = performance.now();
    if (flyRaf !== 0) cancelAnimationFrame(flyRaf);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      set({
        spin: startSpin + (endSpin - startSpin) * e,
        pitch: startPitch + (endPitch - startPitch) * e,
      });
      if (t < 1) flyRaf = requestAnimationFrame(tick);
      else flyRaf = 0;
    };
    flyRaf = requestAnimationFrame(tick);
  },

  setColor: (l, c, h) => {
    const mapped = clampLch(l, c, h);
    set({ l: mapped.l, c: mapped.c, h: mapped.h });
  },
  selectColor: (l, c, h) => {
    const mapped = clampLch(l, c, h);
    set({ l: mapped.l, c: mapped.c, h: mapped.h });
    get().flyTo(mapped);
  },
  setSpin: (spin) => {
    if (flyRaf !== 0) cancelAnimationFrame(flyRaf);
    flyRaf = 0;
    set({ spin });
  },
  setPitch: (pitch) => {
    if (flyRaf !== 0) cancelAnimationFrame(flyRaf);
    flyRaf = 0;
    set({ pitch: Math.min(75, Math.max(-75, pitch)) });
  },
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
