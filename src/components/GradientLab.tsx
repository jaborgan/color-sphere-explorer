import { useEffect, useMemo, useState } from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Crosshair, Save } from "lucide-react";
import { useColorStore } from "@/store/colorStore";
import { hexToRgb, lchToHex, MAXC, srgbToLab, type LCh } from "@/lib/color";
import { LchSlider, gradientFor } from "./LchSlider";
import { sphereCenterLch } from "./ColorSphere";
import { useToast } from "./Toast";
import { Tooltip } from "./Tooltip";

const STEP_OPTIONS = [3, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
const SMOOTH_STOPS = 64;

type Lab = [number, number, number];

function displayedLab(lch: LCh): Lab {
  const rgb = hexToRgb(lchToHex(lch.l, lch.c, lch.h));
  if (!rgb) return [lch.l, 0, 0];
  return srgbToLab(rgb.r, rgb.g, rgb.b);
}

function lerpLab(a: Lab, b: Lab, t: number): Lab {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function labToLch(lab: Lab): LCh {
  const c = Math.hypot(lab[1], lab[2]);
  const h = ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
  return { l: lab[0], c, h };
}

function labPairToHex(a: Lab, b: Lab, t: number): { lch: LCh; hex: string } {
  const lch = labToLch(lerpLab(a, b, t));
  return { lch, hex: lchToHex(lch.l, lch.c, lch.h) };
}

function EndHeader(props: { label: string; hex: string; action?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-2">
      <span
        className="h-6 w-6 shrink-0 rounded-md border border-white/25"
        style={{ background: props.hex }}
      />
      <span className="text-xs font-semibold uppercase tracking-wider text-mist">{props.label}</span>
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
  const setColor = useColorStore((s) => s.setColor);
  const addManyToPalette = useColorStore((s) => s.addManyToPalette);
  const notify = useToast();

  const [endB, setEndB] = useState<LCh>(() => sphereCenterLch(spin, pitch));
  const [stepIdx, setStepIdx] = useState(5);

  useEffect(() => {
    setEndB(sphereCenterLch(spin, pitch));
  }, [spin, pitch]);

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

  const endpoints = useMemo(
    () => ({
      a: displayedLab({ l, c, h }),
      b: displayedLab(endB),
    }),
    [l, c, h, endB],
  );

  const steps = useMemo(() => {
    return Array.from({ length: stepCount }, (_, i) => {
      const t = stepCount === 1 ? 0 : i / (stepCount - 1);
      const { lch, hex } = labPairToHex(endpoints.a, endpoints.b, t);
      return { ...lch, hex };
    });
  }, [endpoints, stepCount]);

  const smoothCss = useMemo(() => {
    const stops: string[] = [];
    for (let i = 0; i <= SMOOTH_STOPS; i++) {
      const t = i / SMOOTH_STOPS;
      const { hex } = labPairToHex(endpoints.a, endpoints.b, t);
      stops.push(`${hex} ${(t * 100).toFixed(1)}%`);
    }
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }, [endpoints]);

  const saveGradient = () => {
    addManyToPalette(steps.map((s) => ({ l: s.l, c: s.c, h: s.h })));
    notify(`Saved ${stepCount}-step gradient to palette`, endAHex);
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1">
      <p className="text-[11px] leading-relaxed text-mist">
        Perceptual gradient between{" "}
        <span className="font-semibold text-white">End A</span> (the picked color) and{" "}
        <span className="font-semibold text-white">End B</span> (the sphere's crosshair color at
        front center). Rotating the sphere re-targets End B; fine-tune either end with its sliders.
        Interpolation runs in CIELAB, so midpoints stay perceptually even.
      </p>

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
            <Tooltip label="Re-sync End B to the sphere crosshair">
              <button
                onClick={() => setEndB(sphereCenterLch(spin, pitch))}
                className="flex items-center gap-1 rounded-md border border-edge bg-white/[0.04] px-1.5 py-1 text-[10px] font-semibold text-mist transition-colors hover:border-glow/50 hover:text-white"
              >
                <Crosshair size={11} />
                Sync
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
          <span className="text-xs font-semibold uppercase tracking-wider text-mist">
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
            style={{ background: smoothCss }}
          />
          <SliderPrimitive.Thumb
            className="block h-5 w-5 cursor-grab rounded-full border-2 border-white shadow-lg shadow-black/60 outline-none transition-transform hover:scale-110 active:cursor-grabbing active:scale-95 focus-visible:ring-2 focus-visible:ring-glow"
            style={{ background: endAHex }}
          />
        </SliderPrimitive.Root>
        <div className="readout flex justify-between text-[10px] text-mist">
          <span>blocky</span>
          <span>smooth</span>
        </div>
      </section>

      <section className="space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-wider text-mist">
          Discrete gradient
        </div>
        <div className="flex h-12 overflow-hidden rounded-lg border border-white/10">
          {steps.map((s, i) => (
            <button
              key={i}
              title={`Step ${i + 1}/${stepCount} · ${s.hex}`}
              onClick={() => setColor(s.l, s.c, s.h)}
              className="h-full min-w-0 flex-1 transition-[filter] hover:brightness-125"
              style={{ background: s.hex }}
            />
          ))}
        </div>
      </section>

      <section className="space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-wider text-mist">
          Smooth sweep
        </div>
        <div
          className="h-12 rounded-lg border border-white/10"
          style={{ background: smoothCss }}
          title={`${endAHex} → ${endBHex}`}
        />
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
