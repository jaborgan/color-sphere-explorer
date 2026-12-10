import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Check, Copy, Plus } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { contrastRatio, HARMONIES, hexToRgb, lchToHex, MAXC, rgbToHex, srgbToLch, type HarmonyName } from "@/lib/color";
import { LchSlider, gradientFor } from "./LchSlider";
import GradientLab from "./GradientLab";
import ColorNamePanel from "./ColorNamePanel";
import ThemeEditor from "./ThemeEditor";
import { useColorStore as useTabStore, type TabName } from "@/store/colorStore";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";
import { cn } from "@/lib/utils";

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
  const selectColor = useColorStore((s) => s.selectColor);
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
      selectColor(lch.l, lch.c, lch.h);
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
        <div className="th-h3 text-[11px] font-semibold uppercase tracking-wider">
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
const TAB_LABELS: Array<[TabName, string]> = [
  ["picker", "picker"],
  ["harmonies", "harmonies"],
  ["gradients", "gradients"],
  ["names", "html color name"],
  ["theme", "theme editor"],
];

export default function ControlPanel() {
  const tab = useTabStore((s) => s.tab);
  const setTab = useTabStore((s) => s.setTab);
  return (
    <TabsPrimitive.Root value={tab} onValueChange={(v) => setTab(v as TabName)} className="flex h-full flex-col">
      <TabsPrimitive.List className="mb-4 grid shrink-0 grid-cols-5 gap-1 rounded-xl border border-edge bg-black/40 p-1">
        {TAB_LABELS.map(([value, label]) => (
          <TabsPrimitive.Trigger
            key={value}
            value={value}
            className="tab-trigger rounded-lg px-1 py-2 text-[10px] font-semibold leading-tight transition-colors data-[state=active]:bg-glow/25 data-[state=active]:text-white"
          >
            {label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      <TabsPrimitive.Content value="picker" className="min-h-0 flex-1 outline-none">
        <PickerPanel />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="harmonies" className="min-h-0 flex-1 outline-none">
        <HarmonyPanel />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="gradients" className="min-h-0 flex-1 outline-none">
        <GradientLab />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="names" className="min-h-0 flex-1 outline-none">
        <ColorNamePanel />
      </TabsPrimitive.Content>
      <TabsPrimitive.Content value="theme" className="min-h-0 flex-1 outline-none">
        <ThemeEditor />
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
  const selectColor = useColorStore((s) => s.selectColor);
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
            onClick={() => selectColor(sw.l, sw.c, sw.h)}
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
