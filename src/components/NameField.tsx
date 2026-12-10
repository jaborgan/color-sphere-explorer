import { useEffect, useMemo, useState } from "react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";
import { scatterWords } from "@/lib/words";

const COUNT = 44;

function makeGeometry() {
  return Array.from({ length: COUNT }, () => ({
    x: Math.random() * 92,
    y: Math.random() * 92,
    size: 1.1 + Math.random() * 2.4,
    dur: 14 + Math.random() * 22,
    delay: -Math.random() * 30,
    anim: Math.random() > 0.5 ? "drift1" : "drift2",
    rot: Math.random() * 24 - 12,
  }));
}

export default function NameField(props: { active: boolean }) {
  const active = props.active;
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);

  // Re-scatter words (new random picks + positions) whenever the color settles.
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setSeed((s) => s + 1), 420);
    return () => window.clearTimeout(t);
  }, [l, c, h]);

  const geometry = useMemo(() => makeGeometry(), [seed]);
  const words = useMemo(() => scatterWords({ l, c, h }, COUNT), [seed, l, c, h]);

  const baseHex = lchToHex(l, c, h);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-[1200ms] ease-out"
      style={{ opacity: active ? 1 : 0 }}
      aria-hidden
    >
      {words.map((word, i) => {
        const g = geometry[i];
        const offset = ((i * 37 + seed * 53) % 60) - 30;
        const tint = lchToHex(
          Math.min(92, Math.max(25, l + ((i * 17) % 30) - 15)),
          Math.min(100, Math.max(10, c * 0.85)),
          (((h + offset) % 360) + 360) % 360,
        );
        return (
          <span
            key={i}
            className="absolute select-none"
            style={{
              left: `${g.x}%`,
              top: `${g.y}%`,
              animation: `${g.anim} ${g.dur}s ease-in-out ${g.delay}s infinite alternate`,
              animationPlayState: active ? "running" : "paused",
            }}
          >
            <span
              key={`${seed}-${word}-${i}`}
              className="text-glitch block font-semibold"
              style={{
                fontSize: `${g.size}rem`,
                color: tint,
                opacity: active ? 0.6 : 0,
                textShadow: `0 0 ${g.size * 8}px ${baseHex}55`,
                transform: `rotate(${g.rot}deg)`,
                whiteSpace: "nowrap",
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
}
