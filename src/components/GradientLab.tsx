import { useEffect, useMemo } from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Dices, Link2, Link2Off, Save } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { gamutMapChroma, lchToHex, MAXC } from "@/lib/color";
import { mix, STEP_OPTIONS } from "@/lib/gradient";
import { LchSlider, gradientFor } from "./LchSlider";
import { sphereCenterLch } from "./ColorSphere";
import { useThemeStore } from "@/store/themeStore";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";
import { cn } from "@/lib/utils";

function EndHeader(props: { label: string; hex: string; action?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-2">
      <span
        className="h-6 w-6 shrink-0 rounded-md border border-white/25"
        style={{ background: props.hex }}
      />
      <span className="th-h3 text-xs font-semibold uppercase tracking-wider">{props.label}</span>
      {props.action}
      <span className="readout ml-auto text-xs font-bold text-white">{props.hex}</span>
    </header>
  );
}

export default function GradientLab() {
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const spin = useColorStore((s) => s.spin);
  const pitch = useColorStore((s) => s.pitch);
  const endB = useColorStore((s) => s.gradEndB);
  const followB = useColorStore((s) => s.gradFollowB);
  const stepIdx = useColorStore((s) => s.gradStepIdx);
  const mode = useColorStore((s) => s.interpMode);
  const setColor = useColorStore((s) => s.setColor);
  const selectColor = useColorStore((s) => s.selectColor);
  const setEndB = useColorStore((s) => s.setGradEndB);
  const setFollowB = useColorStore((s) => s.setGradFollowB);
  const setStepIdx = useColorStore((s) => s.setGradStepIdx);
  const addManyToPalette = useColorStore((s) => s.addManyToPalette);
  const saveGradientGroup = useThemeStore((s) => s.saveGradientGroup);
  const notify = useToast();

  useEffect(() => {
    if (followB) setEndB(sphereCenterLch(spin, pitch));
  }, [spin, pitch, followB, setEndB]);

  const endAHex = lchToHex(l, c, h);
  const endBHex = lchToHex(endB.l, endB.c, endB.h);
  const stepCount = STEP_OPTIONS[stepIdx];

  const rails = useMemo(
    () => ({
      l: gradientFor("l", l, c, h),
      c: gradientFor("c", l, c, h),
      h: gradientFor("h", l, c, h),
    }),
    [l, c, h],
  );
  const railsB = useMemo(
    () => ({
      l: gradientFor("l", endB.l, endB.c, endB.h),
      c: gradientFor("c", endB.l, endB.c, endB.h),
      h: gradientFor("h", endB.l, endB.c, endB.h),
    }),
    [endB],
  );

  const randomGradient = () => {
    const nextStepIdx = Math.floor(Math.random() * STEP_OPTIONS.length);
    const randLch = () => {
      const lRand = 15 + Math.random() * 70;
      const cRand = 20 + Math.random() * 95;
      const hRand = Math.random() * 360;
      const { c: cm } = gamutMapChroma(lRand, cRand, hRand);
      return { l: lRand, c: cm, h: hRand };
    };
    const a = randLch();
    const b = randLch();
    if (followB) setFollowB(false);
    setEndB(b);
    setStepIdx(nextStepIdx);
    selectColor(a.l, a.c, a.h);
    notify(`Random gradient · ${STEP_OPTIONS[nextStepIdx]} steps`, lchToHex(a.l, a.c, a.h));
  };

  const saveGradient = () => {
    const steps = Array.from({ length: stepCount }, (_, i) => {
      const t = stepCount === 1 ? 0 : i / (stepCount - 1);
      return mix(mode, { l, c, h }, endB, t).lch;
    });
    addManyToPalette(steps);
    saveGradientGroup(
      steps.map((s) => ({ l: s.l, c: s.c, h: s.h })),
      `${stepCount}-step · ${endAHex}→${endBHex}`,
    );
    notify(`Saved ${stepCount}-step gradient to palette & theme groups`, endAHex);
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      <p className="th-p text-[11px] leading-relaxed">
        Gradient between <span className="font-semibold text-white">End A</span> (the picked color)
        and <span className="font-semibold text-white">End B</span>. The gradient bars are displayed
        full-width in the sphere window — click any step to select that color. The interpolation
        model switch lives in the top bar and applies everywhere.
      </p>

      <button
        onClick={randomGradient}
        className="flex items-center justify-center gap-2 rounded-xl border border-glow/40 bg-glow/15 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-glow/25 active:scale-[0.98]"
      >
        <Dices size={16} />
        Random gradient
      </button>

      <section className="space-y-2.5 rounded-xl border border-edge bg-black/30 p-3">
        <EndHeader label="End A · Picked color" hex={endAHex} />
        <LchSlider
          label="Lightness"
          value={Math.round(l)}
          max={100}
          gradient={rails.l}
          thumbColor={endAHex}
          format={(v) => `L* ${v}`}
          onChange={(v) => setColor(v, c, h)}
        />
        <LchSlider
          label="Chroma"
          value={Math.round(c)}
          max={MAXC}
          gradient={rails.c}
          thumbColor={endAHex}
          format={(v) => `C* ${v}`}
          onChange={(v) => setColor(l, v, h)}
        />
        <LchSlider
          label="Hue"
          value={Math.round(h)}
          max={359}
          gradient={rails.h}
          thumbColor={endAHex}
          format={(v) => `${v}°`}
          onChange={(v) => setColor(l, c, v)}
        />
      </section>

      <section className="space-y-2.5 rounded-xl border border-edge bg-black/30 p-3">
        <EndHeader
          label="End B · Sphere crosshair"
          hex={endBHex}
          action={
            <Tooltip label={followB ? "Unlink from sphere (manual End B)" : "Link End B to the sphere crosshair"}>
              <button
                onClick={() => {
                  const next = !followB;
                  setFollowB(next);
                  if (next) setEndB(sphereCenterLch(spin, pitch));
                }}
                className={cn(
                  "flex items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-semibold transition-colors",
                  followB
                    ? "border-glow/50 bg-glow/15 text-white"
                    : "border-edge bg-white/[0.04] text-mist hover:border-glow/50 hover:text-white",
                )}
              >
                {followB ? <Link2 size={11} /> : <Link2Off size={11} />}
                {followB ? "Linked" : "Manual"}
              </button>
            </Tooltip>
          }
        />
        <LchSlider
          label="Lightness"
          value={Math.round(endB.l)}
          max={100}
          gradient={railsB.l}
          thumbColor={endBHex}
          format={(v) => `L* ${v}`}
          onChange={(v) => setEndB({ l: v, c: endB.c, h: endB.h })}
        />
        <LchSlider
          label="Chroma"
          value={Math.round(endB.c)}
          max={MAXC}
          gradient={railsB.c}
          thumbColor={endBHex}
          format={(v) => `C* ${v}`}
          onChange={(v) => setEndB({ l: endB.l, c: v, h: endB.h })}
        />
        <LchSlider
          label="Hue"
          value={Math.round(endB.h)}
          max={359}
          gradient={railsB.h}
          thumbColor={endBHex}
          format={(v) => `${v}°`}
          onChange={(v) => setEndB({ l: endB.l, c: endB.c, h: v })}
        />
      </section>

      <section className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <span className="th-h3 text-xs font-semibold uppercase tracking-wider">
            Resolution
          </span>
          <span className="readout text-xs font-semibold text-white">{stepCount} steps</span>
        </div>
        <SliderPrimitive.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[stepIdx]}
          min={0}
          max={STEP_OPTIONS.length - 1}
          step={1}
          aria-label="Gradient resolution"
          onValueChange={(v) => setStepIdx(v[0])}
        >
          <SliderPrimitive.Track
            className="relative h-2.5 w-full grow rounded-full border border-white/10"
            style={{ background: rails.h }}
          />
          <SliderPrimitive.Thumb
            className="block h-5 w-5 cursor-grab rounded-full border-2 border-white shadow-lg shadow-black/60 outline-none transition-transform hover:scale-110 active:cursor-grabbing active:scale-95 focus-visible:ring-2 focus-visible:ring-glow"
            style={{ background: endAHex }}
          />
        </SliderPrimitive.Root>
        <div className="th-p readout flex justify-between text-[10px]">
          <span>3 · blocky</span>
          <span>1024 · smooth</span>
        </div>
      </section>

      <button
        onClick={saveGradient}
        className="mt-auto flex items-center justify-center gap-2 rounded-xl border border-edge bg-white/[0.04] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:border-glow/50 hover:bg-glow/15 active:scale-[0.98]"
      >
        <Save size={15} />
        Save gradient to palette ({stepCount})
      </button>
    </div>
  );
}
