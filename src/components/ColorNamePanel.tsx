import { useMemo } from "react";
import { motion } from "framer-motion";
import { FileJson, FileText } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";
import { FAMILY_LABELS, familyColors, familyOf, nearestNamed, NAMED_COLORS } from "@/lib/namedColors";
import { buildWordSet, wordSetText, WORD_CATEGORIES, CATEGORY_POOLS } from "@/lib/words";
import { Tooltip } from "./Tooltip";
import { useToast } from "./Toast";

export default function ColorNamePanel() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const selectColor = useColorStore((s) => s.selectColor);
  const notify = useToast();

  const download = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const set = buildWordSet({ l, c, h });
    set.hex = lchToHex(l, c, h);
    download(JSON.stringify(set, null, 2), `word-set-${set.colorName}.json`, "application/json");
    notify(`Exported word set (.json) — ${set.colorName}`, set.hex);
  };

  const exportTxt = () => {
    download(wordSetText({ l, c, h }), `word-set-${nearestNamed({ l, c, h }, 1)[0].name}.txt`, "text/plain");
    notify("Exported word set (.txt)", lchToHex(l, c, h));
  };

  const hero = useMemo(() => nearestNamed({ l, c, h }, 1)[0], [l, c, h]);
  const nearest16 = useMemo(() => nearestNamed({ l, c, h }, 16).slice(1), [l, c, h]);
  const family = useMemo(() => familyOf({ l, c, h }), [l, c, h]);
  const familySwatches = useMemo(() => familyColors(family), [family]);

  const pick = (name: string) => {
    const nc = NAMED_COLORS.find((n) => n.name === name);
    if (!nc) return;
    selectColor(nc.lch.l, nc.lch.c, nc.lch.h);
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      <div className="rounded-xl border border-edge bg-black/30 p-4 text-center">
        <div
          className="text-glitch break-words text-3xl font-black tracking-tight"
          key={hero.name}
          style={{ color: hero.hex, textShadow: `0 0 18px ${hero.hex}66, 0 0 42px ${hero.hex}33` }}
        >
          {hero.name}
        </div>
        <div className="readout mt-2 text-[11px] text-mist">
          {hero.hex} · closest HTML color name · {FAMILY_LABELS[family]}
        </div>
      </div>

      <section className="space-y-1.5">
        <div className="th-h3 text-xs font-semibold uppercase tracking-wider">
          {FAMILY_LABELS[family]} ({familySwatches.length})
        </div>
        <div className="flex flex-wrap gap-1.5">
          {familySwatches.map((nc) => (
            <Tooltip key={nc.name} label={`${nc.name} · ${nc.hex}`}>
              <motion.button
                layout
                onClick={() => pick(nc.name)}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.95 }}
                className="h-8 w-8 rounded-lg border border-white/20 shadow-md shadow-black/50"
                style={{ background: nc.hex }}
              />
            </Tooltip>
          ))}
        </div>
      </section>

      <section className="space-y-1.5">
        <div className="th-h3 text-xs font-semibold uppercase tracking-wider">
          16 closest named colors
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {nearest16.map((nc) => (
            <Tooltip key={nc.name} label={`${nc.name} · ${nc.hex}`}>
              <motion.button
                layout
                onClick={() => pick(nc.name)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-1 rounded-lg border border-edge bg-black/30 p-1.5 transition-colors hover:border-glow/50"
              >
                <span
                  className="h-7 w-full rounded border border-white/15"
                  style={{ background: nc.hex }}
                />
                <span className="w-full truncate text-center text-[9px] font-semibold text-mist">
                  {nc.name}
                </span>
              </motion.button>
            </Tooltip>
          ))}
        </div>
      </section>

      <section className="space-y-1.5">
        <div className="th-h3 text-xs font-semibold uppercase tracking-wider">
          Export word set
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportTxt}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-white/[0.04] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
          >
            <FileText size={13} />
            .txt
          </button>
          <button
            onClick={exportJson}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-edge bg-white/[0.04] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
          >
            <FileJson size={13} />
            .json
          </button>
        </div>
        <p className="th-p text-[10px] leading-relaxed">
          Exports the generated word set for the current color: closest names, family
          associations, and all {WORD_CATEGORIES.length} word categories ({WORD_CATEGORIES.join(", ")}
          — {CATEGORY_POOLS.nature.length}+ words each).
        </p>
      </section>

      <p className="th-p mt-auto text-[11px] leading-relaxed">
        Selecting a name smoothly rotates the sphere so that color sits at the crosshair, and the
        floating word field behind the sphere re-tunes to match — every new color scatters a fresh
        random word set.
      </p>
    </div>
  );
}
