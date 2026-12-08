import { AnimatePresence, motion } from "framer-motion";
import { Braces, Trash2, X } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";

export default function PaletteBar() {
  const palette = useColorStore((s) => s.palette);
  const heavy = palette.length > 150;
  const removeFromPalette = useColorStore((s) => s.removeFromPalette);
  const clearPalette = useColorStore((s) => s.clearPalette);
  const selectColor = useColorStore((s) => s.selectColor);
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
      <div className="flex min-w-0 flex-1 flex-wrap gap-2 overflow-y-auto max-h-24">
        {heavy &&
          palette.map((p) => {
            const hex = lchToHex(p.l, p.c, p.h);
            return (
              <button
                key={p.id}
                title={`${hex} — click to select`}
                onClick={() => selectColor(p.l, p.c, p.h)}
                className="h-7 w-7 shrink-0 rounded border border-white/20 transition-transform hover:scale-110"
                style={{ background: hex }}
              />
            );
          })}
        {!heavy && (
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
                    onClick={() => selectColor(p.l, p.c, p.h)}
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
        )}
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
