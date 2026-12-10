import { AnimatePresence, motion } from "framer-motion";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { MousePointerClick, RotateCcw } from "lucide-react";
import ColorSphere from "@/components/ColorSphere";
import ControlPanel from "@/components/ControlPanel";
import GradientBars from "@/components/GradientBars";
import NameField from "@/components/NameField";
import PaletteBar from "@/components/PaletteBar";
import { ToastProvider, useToast } from "@/components/Toast";
import { Tooltip } from "@/components/Tooltip";
import { useColorStore } from "@/store/colorStore";
import { useThemeStore } from "@/store/themeStore";
import { lchToHex } from "@/lib/color";
import { MODES } from "@/lib/gradient";
import { cn } from "@/lib/utils";

function ModeToggle() {
  const mode = useColorStore((s) => s.interpMode);
  const setInterpMode = useColorStore((s) => s.setInterpMode);
  return (
    <Tooltip label="Gradient interpolation model — applies everywhere, persists across tabs">
      <div className="flex shrink-0 items-center gap-1 rounded-xl border border-edge bg-black/40 p-1">
        <span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-mist">
          Model
        </span>
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setInterpMode(m.id)}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
              mode === m.id ? "bg-glow/25 text-white" : "text-mist hover:text-white",
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
    </Tooltip>
  );
}

function Shell() {
  const setSpin = useColorStore((s) => s.setSpin);
  const setPitch = useColorStore((s) => s.setPitch);
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const tab = useColorStore((s) => s.tab);
  const theme = useThemeStore((s) => s.theme);
  const notify = useToast();

  const themeVars: Record<string, string> = {};
  if (theme.background) {
    themeVars["--th-bg"] = lchToHex(theme.background.l, theme.background.c, theme.background.h);
    themeVars["--th-panel"] =
      lchToHex(theme.background.l, theme.background.c, theme.background.h) + "D9";
  }
  if (theme.border) {
    themeVars["--th-border"] = lchToHex(theme.border.l, theme.border.c, theme.border.h) + "A6";
  }
  for (const slot of ["h1", "h2", "h3", "paragraph"] as const) {
    const col = theme[slot];
    if (col) themeVars[`--th-${slot === "paragraph" ? "p" : slot}`] = lchToHex(col.l, col.c, col.h);
  }

  const resetView = () => {
    setSpin(0);
    setPitch(22);
    notify("View reset — hue 0° facing front");
  };

  return (
    <div className="app-bg flex h-full w-full flex-col gap-4 p-5" style={themeVars as React.CSSProperties}>
      <header className="flex shrink-0 items-center justify-between gap-3">
        <div>
          <h1 className="th-h1 text-xl font-bold tracking-tight">
            Color Sphere Explorer
          </h1>
          <p className="th-p text-xs">
            Perceptually uniform CIELCH color space — lightness is the vertical axis, chroma the
            radius, hue the longitude
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ModeToggle />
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
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl">
            <NameField active={tab === "names"} />
          </div>
          <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3">
            <div className="min-h-0 flex-1">
              <ColorSphere />
            </div>
            <AnimatePresence>
              {tab === "gradients" && (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 14 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="shrink-0"
                >
                  <GradientBars large />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {tab !== "gradients" && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-edge bg-black/60 px-4 py-1.5 text-xs text-mist">
              <MousePointerClick size={13} className="text-glow" />
              Drag to rotate the gamut sphere · Click to pick a color
            </div>
          )}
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
