import { motion } from "framer-motion";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { MousePointerClick, RotateCcw } from "lucide-react";
import ColorSphere from "@/components/ColorSphere";
import ControlPanel from "@/components/ControlPanel";
import NameField from "@/components/NameField";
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
  const tab = useColorStore((s) => s.tab);
  const notify = useToast();

  const resetView = () => {
    setSpin(0);
    setPitch(22);
    notify("View reset — hue 0° facing front");
  };

  return (
    <div className="app-bg relative h-full w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-0">
        <NameField active={tab === "names"} />
      </div>
      <div className="relative z-10 flex h-full w-full flex-col gap-4 p-5">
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
