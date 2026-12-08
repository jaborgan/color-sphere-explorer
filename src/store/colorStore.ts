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
