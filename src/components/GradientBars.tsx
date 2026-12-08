import { useMemo } from "react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex, type LCh } from "@/lib/color";
import { MODES, mix, SMOOTH_STOPS, STEP_OPTIONS } from "@/lib/gradient";
import { cn } from "@/lib/utils";

export function useGradientData() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const endB = useColorStore((s) => s.gradEndB);
  const mode = useColorStore((s) => s.interpMode);
  const stepIdx = useColorStore((s) => s.gradStepIdx);
  const selectColor = useColorStore((s) => s.selectColor);

  const endA: LCh = { l, c, h };
  const stepCount = STEP_OPTIONS[Math.min(stepIdx, STEP_OPTIONS.length - 1)];

  const steps = useMemo(
    () =>
      Array.from({ length: stepCount }, (_, i) => {
        const t = stepCount === 1 ? 0 : i / (stepCount - 1);
        const { lch, hex } = mix(mode, endA, endB, t);
        return { ...lch, hex };
      }),
    [mode, l, c, h, endB, stepCount],
  );

  const smoothCss = useMemo(() => {
    const stops: string[] = [];
    for (let i = 0; i <= SMOOTH_STOPS; i++) {
      const t = i / SMOOTH_STOPS;
      const { hex } = mix(mode, endA, endB, t);
      stops.push(`${hex} ${(t * 100).toFixed(1)}%`);
    }
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }, [mode, l, c, h, endB]);

  const modeLabel = MODES.find((m) => m.id === mode)?.label ?? mode.toUpperCase();
  const endAHex = lchToHex(l, c, h);
  const endBHex = lchToHex(endB.l, endB.c, endB.h);

  return { steps, smoothCss, stepCount, mode, modeLabel, endAHex, endBHex, selectColor };
}

export default function GradientBars(props: { large?: boolean }) {
  const { steps, smoothCss, stepCount, modeLabel, endAHex, endBHex, selectColor } =
    useGradientData();
  const large = !!props.large;

  return (
    <div className={cn("w-full space-y-2", large ? "px-1 pb-1" : "")}>
      <div className="flex items-baseline justify-between">
        <span
          className={cn(
            "font-semibold uppercase tracking-wider text-mist",
            large ? "text-[11px]" : "text-xs",
          )}
        >
          Discrete gradient · {stepCount} steps
        </span>
        <span className="readout text-[11px] text-mist">
          {modeLabel} · {endAHex} → {endBHex}
        </span>
      </div>
      <div
        className={cn(
          "flex w-full overflow-hidden rounded-xl border border-white/10",
          large ? "h-20 shadow-lg shadow-black/40" : "h-12",
        )}
      >
        {steps.map((s, i) => (
          <button
            key={i}
            title={`Step ${i + 1}/${stepCount} · ${s.hex}`}
            onClick={() => selectColor(s.l, s.c, s.h)}
            className="h-full min-w-0 flex-1 transition-[filter] hover:brightness-125"
            style={{ background: s.hex }}
          />
        ))}
      </div>
      <div
        className={cn("w-full rounded-xl border border-white/10", large ? "h-20" : "h-12")}
        style={{ background: smoothCss }}
        title={`Smooth sweep · ${endAHex} → ${endBHex} · ${modeLabel}`}
      />
    </div>
  );
}
