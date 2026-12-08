import * as SliderPrimitive from "@radix-ui/react-slider";
import { lchToHex, MAXC } from "@/lib/color";

export function gradientFor(axis: "l" | "c" | "h", l: number, c: number, h: number): string {
  const steps = 14;
  const stops: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const l2 = axis === "l" ? t * 100 : l;
    const c2 = axis === "c" ? t * MAXC : c;
    const h2 = axis === "h" ? t * 360 : h;
    stops.push(`${lchToHex(l2, c2, h2)} ${(t * 100).toFixed(1)}%`);
  }
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

export function LchSlider(props: {
  label: string;
  value: number;
  max: number;
  gradient: string;
  thumbColor: string;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-mist">{props.label}</span>
        <span className="readout text-xs font-semibold text-white">{props.format(props.value)}</span>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        value={[props.value]}
        max={props.max}
        min={0}
        step={1}
        aria-label={props.label}
        onValueChange={(v) => props.onChange(v[0])}
      >
        <SliderPrimitive.Track
          className="relative h-2.5 w-full grow overflow-hidden rounded-full border border-white/10"
          style={{ background: props.gradient }}
        />
        <SliderPrimitive.Thumb
          className="block h-5 w-5 cursor-grab rounded-full border-2 border-white shadow-lg shadow-black/60 outline-none transition-transform hover:scale-110 active:cursor-grabbing active:scale-95 focus-visible:ring-2 focus-visible:ring-glow"
          style={{ background: props.thumbColor }}
        />
      </SliderPrimitive.Root>
    </div>
  );
}
