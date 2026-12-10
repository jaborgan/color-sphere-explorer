import { useColorStore } from "@/store/colorStore";
import { useThemeStore, THEME_SLOTS } from "@/store/themeStore";
import { lchToHex } from "@/lib/color";
import { RotateCcw, Palette as PaletteIcon, Wand2 } from "lucide-react";
import { Tooltip } from "./Tooltip";
import { useToast } from "./Toast";
import { cn } from "@/lib/utils";

export default function ThemeEditor() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const palette = useColorStore((s) => s.palette);
  const theme = useThemeStore((s) => s.theme);
  const savedGradients = useThemeStore((s) => s.savedGradients);
  const assignSlot = useThemeStore((s) => s.assignSlot);
  const applyColorSet = useThemeStore((s) => s.applyColorSet);
  const resetTheme = useThemeStore((s) => s.resetTheme);
  const notify = useToast();

  const currentHex = lchToHex(l, c, h);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      <p className="th-p text-[11px] leading-relaxed">
        Click a color on the sphere, then assign it to a text or surface role below — the whole
        application re-themes live and stays themed as you move between tabs.
      </p>

      <div className="flex items-center gap-3 rounded-xl border border-edge bg-black/30 p-3">
        <span
          className="h-10 w-10 shrink-0 rounded-lg border border-white/25"
          style={{ background: currentHex }}
        />
        <div>
          <div className="readout text-sm font-bold text-white">{currentHex}</div>
          <div className="th-p text-[11px]">color on the crosshair — click the sphere to pick</div>
        </div>
      </div>

      <section className="space-y-1.5">
        <div className="th-h3 text-xs font-semibold uppercase tracking-wider">Assign to role</div>
        <div className="grid grid-cols-2 gap-1.5">
          {THEME_SLOTS.map((slot) => {
            const assigned = theme[slot.id];
            return (
              <Tooltip key={slot.id} label={`Set ${slot.label} to ${currentHex}`}>
                <button
                  onClick={() => {
                    assignSlot(slot.id, { l, c, h });
                    notify(`${slot.label} → ${currentHex}`, currentHex);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-edge bg-white/[0.03] px-2 py-2 text-left transition-colors hover:border-glow/50 hover:bg-glow/15"
                >
                  <span
                    className="h-6 w-6 shrink-0 rounded border border-white/20"
                    style={{ background: assigned ? lchToHex(assigned.l, assigned.c, assigned.h) : "transparent" }}
                  />
                  <span className="th-h3 min-w-0 truncate text-[11px] font-semibold">
                    {slot.label}
                  </span>
                </button>
              </Tooltip>
            );
          })}
        </div>
      </section>

      <section className="space-y-1.5">
        <div className="th-h3 text-xs font-semibold uppercase tracking-wider">
          Apply a saved group
        </div>
        <button
          onClick={() => {
            if (palette.length === 0) return;
            applyColorSet(palette.map((p) => ({ l: p.l, c: p.c, h: p.h })));
            notify(`Palette applied as theme (${palette.length} colors)`, lchToHex(palette[0].l, palette[0].c, palette[0].h));
          }}
          disabled={palette.length === 0}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors",
            palette.length === 0
              ? "cursor-not-allowed border-edge/50 text-mist/40"
              : "border-edge bg-white/[0.04] text-white hover:border-glow/50 hover:bg-glow/15",
          )}
        >
          <PaletteIcon size={15} />
          Apply palette as theme ({palette.length})
        </button>

        <div className="space-y-1">
          {savedGradients.length === 0 ? (
            <p className="th-p px-1 text-[11px]">
              Save a gradient in the Gradients tab and it will appear here as an applyable theme
              group.
            </p>
          ) : (
            savedGradients.map((g) => (
              <div
                key={g.id}
                className="flex items-center gap-2 rounded-lg border border-edge bg-black/30 p-2"
              >
                <span className="flex h-6 min-w-0 flex-1 overflow-hidden rounded border border-white/15">
                  {g.colors.slice(0, 12).map((col, i) => (
                    <span key={i} className="min-w-0 flex-1" style={{ background: lchToHex(col.l, col.c, col.h) }} />
                  ))}
                </span>
                <span className="th-p w-28 shrink-0 truncate text-[10px]">{g.label}</span>
                <Tooltip label="Apply this gradient as the theme">
                  <button
                    onClick={() => {
                      applyColorSet(g.colors);
                      notify(`Gradient theme applied: ${g.label}`, lchToHex(g.colors[0].l, g.colors[0].c, g.colors[0].h));
                    }}
                    className="shrink-0 rounded-md border border-edge bg-white/[0.04] px-2 py-1 text-[10px] font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15"
                  >
                    <Wand2 size={12} />
                  </button>
                </Tooltip>
              </div>
            ))
          )}
        </div>
      </section>

      <button
        onClick={() => {
          resetTheme();
          notify("Theme reset to standard display");
        }}
        className="mt-auto flex items-center justify-center gap-2 rounded-xl border border-edge bg-white/[0.04] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:border-red-400/50 hover:bg-red-400/10 active:scale-[0.98]"
      >
        <RotateCcw size={15} />
        Reset to standard display
      </button>
    </div>
  );
}
