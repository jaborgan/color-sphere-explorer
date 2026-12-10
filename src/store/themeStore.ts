import { create } from "zustand";
import type { LCh } from "@/lib/color";

export type ThemeSlot = "h1" | "h2" | "h3" | "paragraph" | "background" | "border";

export const THEME_SLOTS: Array<{ id: ThemeSlot; label: string }> = [
  { id: "h1", label: "h1" },
  { id: "h2", label: "h2" },
  { id: "h3", label: "h3" },
  { id: "paragraph", label: "paragraph" },
  { id: "background", label: "background" },
  { id: "border", label: "window border" },
];

export type ThemeMap = Record<ThemeSlot, LCh | null>;

const EMPTY_THEME: ThemeMap = {
  h1: null,
  h2: null,
  h3: null,
  paragraph: null,
  background: null,
  border: null,
};

export interface SavedGradient {
  id: string;
  label: string;
  colors: LCh[];
}

function deriveTheme(colors: LCh[]): ThemeMap {
  if (colors.length === 0) return { ...EMPTY_THEME };
  const byL = [...colors].sort((a, b) => a.l - b.l);
  const byC = [...colors].sort((a, b) => b.c - a.c);
  const mid = byL[Math.floor(byL.length / 2)];
  return {
    background: byL[0],
    border: byL[Math.min(1, byL.length - 1)],
    paragraph: byL[byL.length - 1],
    h1: byC[0],
    h2: byC[1] ?? byC[0],
    h3: mid,
  };
}

interface ThemeState {
  theme: ThemeMap;
  savedGradients: SavedGradient[];
  assignSlot: (slot: ThemeSlot, color: LCh) => void;
  applyColorSet: (colors: LCh[]) => void;
  resetTheme: () => void;
  saveGradientGroup: (colors: LCh[], label: string) => void;
}

let gradId = 0;

export const useThemeStore = create<ThemeState>((set) => ({
  theme: { ...EMPTY_THEME },
  savedGradients: [],
  assignSlot: (slot, color) =>
    set((s) => ({ theme: { ...s.theme, [slot]: { ...color } } })),
  applyColorSet: (colors) => set({ theme: deriveTheme(colors) }),
  resetTheme: () => set({ theme: { ...EMPTY_THEME } }),
  saveGradientGroup: (colors, label) =>
    set((s) => ({
      savedGradients: [
        { id: `grad-${Date.now().toString(36)}-${gradId++}`, label, colors },
        ...s.savedGradients,
      ].slice(0, 24),
    })),
}));
