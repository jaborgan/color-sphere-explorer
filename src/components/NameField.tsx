import { useMemo, useState } from "react";
import { useColorStore } from "@/store/colorStore";
import { lchToHex } from "@/lib/color";
import { FAMILY_ASSOCIATIONS, familyOf, nearestNamed } from "@/lib/namedColors";

const COUNT = 44;

export default function NameField(props: { active: boolean }) {
  const active = props.active;
  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const hero = useMemo(() => nearestNamed({ l, c, h }, 8), [l, c, h]);
  const family = useMemo(() => familyOf({ l, c, h }), [l, c, h]);
  const words = useMemo(() => {
    const base = hero.map((n) => n.name);
    const assoc = FAMILY_ASSOCIATIONS[family];
    const pool = [...base, ...assoc];
    const out: string[] = [];
    for (let i = 0; i < COUNT; i++) out.push(pool[i % pool.length]);
    return out;
  }, [hero, family]);

  const [geometry] = useState(() =>
    Array.from({ length: COUNT }, () => ({
      x: Math.random() * 96,
      y: Math.random() * 96,
      size: 1.1 + Math.random() * 2.4,
      dur: 14 + Math.random() * 22,
      delay: -Math.random() * 30,
      anim: Math.random() > 0.5 ? "drift1" : "drift2",
      rot: Math.random() * 24 - 12,
    })),
  );

  const baseHex = lchToHex(l, c, h);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-[1200ms] ease-out"
      style={{ opacity: active ? 1 : 0 }}
      aria-hidden
    >
      {words.map((word, i) => {
        const g = geometry[i];
        const offset = ((i * 37) % 60) - 30;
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
              key={word}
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
