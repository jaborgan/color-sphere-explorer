import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useColorStore } from "@/store/colorStore";
import { hexToRgb, linearToSrgb, lchToHex, srgbToLch, type LCh } from "@/lib/color";

const SIZE = 480;
const MAXC = 115;
const DEG = Math.PI / 180;
const EPS = 216 / 24389;
const KAPPA = 24389 / 27;

const G_N = 2048;
const G_LUT = new Float32Array(G_N + 1);
for (let i = 0; i <= G_N; i++) G_LUT[i] = linearToSrgb(i / G_N);

function gamma(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 255;
  const t = x * G_N;
  const i = t | 0;
  const f = t - i;
  return (G_LUT[i] + (G_LUT[i + 1] - G_LUT[i]) * f) * 255;
}

const L_STEP = 2;
const H_STEP = 2;
const L_N = 51;
const H_N = 181;

const MAXC_TABLE = (() => {
  const table = new Float32Array(L_N * H_N);
  const probe = { r: 0, g: 0, b: 0 };
  const inGamut = (l: number, c: number, hDeg: number) => {
    const hr = hDeg * DEG;
    const a = Math.cos(hr) * c;
    const b = Math.sin(hr) * c;
    const fy = (l + 16) / 116;
    const fx = fy + a / 500;
    const fz = fy - b / 200;
    const finv = (t: number) => {
      const t3 = t * t * t;
      return t3 > EPS ? t3 : (116 * t - 16) / KAPPA;
    };
    const xr = finv(fx) * 0.95047;
    const yr = finv(fy);
    const zr = finv(fz) * 1.08883;
    const rl = 3.2404542 * xr - 1.5371385 * yr - 0.4985314 * zr;
    const gl = -0.969266 * xr + 1.8760108 * yr + 0.041556 * zr;
    const bl = 0.0556434 * xr - 0.2040259 * yr + 1.0572252 * zr;
    probe.r = rl;
    probe.g = gl;
    probe.b = bl;
    return rl >= 0 && rl <= 1 && gl >= 0 && gl <= 1 && bl >= 0 && bl <= 1;
  };
  for (let li = 0; li < L_N; li++) {
    const l = li * L_STEP;
    for (let hi = 0; hi < H_N; hi++) {
      const h = (hi * H_STEP) % 360;
      let lo = 0;
      let up = 140;
      if (inGamut(l, up, h)) {
        lo = up;
      } else {
        for (let k = 0; k < 16; k++) {
          const mid = (lo + up) / 2;
          if (inGamut(l, mid, h)) lo = mid;
          else up = mid;
        }
      }
      table[li * H_N + hi] = lo;
    }
  }
  return table;
})();

function sampleMaxC(l: number, h: number): number {
  const lf = Math.min(L_N - 1, Math.max(0, l / L_STEP));
  const hf = (((h % 360) + 360) % 360) / H_STEP;
  const li0 = Math.min(L_N - 2, Math.floor(lf));
  const li1 = li0 + 1;
  const hi0 = Math.floor(hf) % H_N;
  const hi1 = (hi0 + 1) % H_N;
  const tl = lf - li0;
  const th = hf - Math.floor(hf);
  const a = MAXC_TABLE[li0 * H_N + hi0];
  const b = MAXC_TABLE[li0 * H_N + hi1];
  const c = MAXC_TABLE[li1 * H_N + hi0];
  const d = MAXC_TABLE[li1 * H_N + hi1];
  return (a + (b - a) * th) * (1 - tl) + (c + (d - c) * th) * tl;
}

function normalizeHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function pixelToLch(u: number, v: number, spin: number, pitch: number): LCh | null {
  const d2 = u * u + v * v;
  if (d2 > 1) return null;
  const w = Math.sqrt(1 - d2);
  const cp = Math.cos(pitch * DEG);
  const sp = Math.sin(pitch * DEG);
  const Yv = -v;
  const Zv = w;
  const y = Yv * cp + Zv * sp;
  const z = -Yv * sp + Zv * cp;
  const l = 50 * (1 + y);
  const c = MAXC * Math.sqrt(u * u + z * z);
  const h = normalizeHue(Math.atan2(z, u) / DEG + spin);
  return { l, c, h };
}

export function sphereCenterLch(spin: number, pitch: number): LCh {
  const picked = pixelToLch(0, 0, spin, pitch);
  if (!picked) return { l: 50, c: 0, h: 0 };
  const hex = lchToHex(picked.l, picked.c, picked.h);
  const rgb = hexToRgb(hex);
  return rgb ? srgbToLch(rgb.r, rgb.g, rgb.b) : picked;
}

function drawCrosshair(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x - 6, y);
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 16, y);
  ctx.moveTo(x, y - 16);
  ctx.lineTo(x, y - 6);
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y + 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, Math.PI * 2);
  ctx.stroke();
}

interface HoverInfo {
  lch: LCh;
  x: number;
  y: number;
  hex: string;
}

export default function ColorSphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<ImageData | null>(null);
  const dragRef = useRef<{ id: number; startX: number; startY: number; lastX: number; lastY: number; moved: boolean } | null>(null);
  const rafRef = useRef(0);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const l = useColorStore((s) => s.l);
  const c = useColorStore((s) => s.c);
  const h = useColorStore((s) => s.h);
  const spin = useColorStore((s) => s.spin);
  const pitch = useColorStore((s) => s.pitch);

  const geo = useMemo(() => {
    const n = SIZE * SIZE;
    const U = new Float32Array(n);
    const V = new Float32Array(n);
    const W = new Float32Array(n);
    const A = new Uint8ClampedArray(n);
    const center = (SIZE - 1) / 2;
    const R = SIZE / 2 - 2;
    for (let py = 0; py < SIZE; py++) {
      for (let px = 0; px < SIZE; px++) {
        const i = py * SIZE + px;
        const u = (px - center) / R;
        const v = (py - center) / R;
        const d2 = u * u + v * v;
        if (d2 > 1) {
          W[i] = -1;
          continue;
        }
        U[i] = u;
        V[i] = v;
        W[i] = Math.sqrt(1 - d2);
        const edge = ((1 - Math.sqrt(d2)) * R) / 1.2;
        A[i] = edge >= 1 ? 255 : edge * 255;
      }
    }
    return { U, V, W, A, R, center };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (!imgRef.current) imgRef.current = ctx.createImageData(SIZE, SIZE);
    const img = imgRef.current;
    const data = img.data;
    const { U, V, W, A, R, center } = geo;

    const spinN = normalizeHue(spin);
    const cp = Math.cos(pitch * DEG);
    const sp = Math.sin(pitch * DEG);

    for (let i = 0, n = SIZE * SIZE; i < n; i++) {
      const w = W[i];
      if (w < 0) continue;
      const u = U[i];
      const v = V[i];
      const Yv = -v;
      const Zv = w;
      const y = Yv * cp + Zv * sp;
      const z = -Yv * sp + Zv * cp;
      const li = 50 * (1 + y);
      const ci = MAXC * Math.sqrt(u * u + z * z);
      const hi = normalizeHue(Math.atan2(z, u) / DEG + spinN);
      const cm = sampleMaxC(li, hi);
      const cc = ci < cm ? ci : cm;
      const hr = hi * DEG;
      const a = Math.cos(hr) * cc;
      const b = Math.sin(hr) * cc;
      const fy = (li + 16) / 116;
      const fx = fy + a / 500;
      const fz = fy - b / 200;
      const xr0 = fx * fx * fx;
      const yr0 = fy * fy * fy;
      const zr0 = fz * fz * fz;
      const xr = (xr0 > EPS ? xr0 : (116 * fx - 16) / KAPPA) * 0.95047;
      const yr = yr0 > EPS ? yr0 : (116 * fy - 16) / KAPPA;
      const zr = (zr0 > EPS ? zr0 : (116 * fz - 16) / KAPPA) * 1.08883;
      const o = i * 4;
      data[o] = gamma(3.2404542 * xr - 1.5371385 * yr - 0.4985314 * zr);
      data[o + 1] = gamma(-0.969266 * xr + 1.8760108 * yr + 0.041556 * zr);
      data[o + 2] = gamma(0.0556434 * xr - 0.2040259 * yr + 1.0572252 * zr);
      data[o + 3] = A[i];
    }
    ctx.putImageData(img, 0, 0);

    const project = (x: number, y: number, z: number) => {
      const Yv = y * cp - z * sp;
      const Zv = y * sp + z * cp;
      return { sx: center + x * R, sy: center - Yv * R, front: Zv >= 0 };
    };

    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.arc(center, center, R + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    const drawPolyline = (points: Array<{ x: number; y: number; z: number }>, style: string) => {
      ctx.strokeStyle = style;
      ctx.beginPath();
      let open = false;
      for (const p of points) {
        const q = project(p.x, p.y, p.z);
        if (q.front) {
          if (open) ctx.lineTo(q.sx, q.sy);
          else {
            ctx.moveTo(q.sx, q.sy);
            open = true;
          }
        } else {
          open = false;
        }
      }
      ctx.stroke();
    };

    const equator: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * Math.PI * 2;
      equator.push({ x: Math.cos(t), y: 0, z: Math.sin(t) });
    }
    drawPolyline(equator, "rgba(255,255,255,0.14)");

    const meridianPhi = (h - spinN) * DEG;
    const meridian: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 64; k++) {
      const yy = -1 + (2 * k) / 64;
      const rr = Math.sqrt(Math.max(0, 1 - yy * yy));
      meridian.push({ x: Math.cos(meridianPhi) * rr, y: yy, z: Math.sin(meridianPhi) * rr });
    }
    drawPolyline(meridian, "rgba(255,255,255,0.20)");

    const axis: Array<{ x: number; y: number; z: number }> = [];
    for (let k = 0; k <= 32; k++) {
      const yy = -1 + (2 * k) / 32;
      axis.push({ x: 0, y: yy, z: 0 });
    }
    drawPolyline(axis, "rgba(255,255,255,0.10)");

    const my = l / 50 - 1;
    const mr = Math.min(1, c / MAXC);
    const mphi = (h - spinN) * DEG;
    const m = project(Math.cos(mphi) * mr, my, Math.sin(mphi) * mr);
    if (m.front) {
      ctx.beginPath();
      ctx.arc(m.sx, m.sy, 10, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,0,0,0.65)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.sx, m.sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = lchToHex(l, c, h);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 3.5;
    drawCrosshair(ctx, center, center);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 1.5;
    drawCrosshair(ctx, center, center);
  }, [geo, spin, pitch, l, c, h]);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  const toLocal = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / rect.width) * SIZE;
    const by = ((clientY - rect.top) / rect.height) * SIZE;
    return {
      u: (bx - geo.center) / geo.R,
      v: (by - geo.center) / geo.R,
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    canvasRef.current?.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
    setHover(null);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 4) drag.moved = true;
      if (drag.moved) {
        const st = useColorStore.getState();
        st.setSpin(st.spin + dx * 0.45);
        st.setPitch(st.pitch + dy * 0.3);
      }
      return;
    }
    const local = toLocal(e.clientX, e.clientY);
    if (!local) return;
    const st = useColorStore.getState();
    const picked = pixelToLch(local.u, local.v, st.spin, st.pitch);
    if (picked) {
      setHover({ lch: picked, x: local.x, y: local.y, hex: lchToHex(picked.l, picked.c, picked.h) });
    } else {
      setHover(null);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.id) return;
    dragRef.current = null;
    canvasRef.current?.releasePointerCapture(e.pointerId);
    if (drag.moved) return;
    const local = toLocal(e.clientX, e.clientY);
    if (!local) return;
    const st = useColorStore.getState();
    const picked = pixelToLch(local.u, local.v, st.spin, st.pitch);
    if (picked) st.setColor(picked.l, picked.c, picked.h);
  };

  const onPointerLeave = () => {
    if (!dragRef.current) setHover(null);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative aspect-square max-h-full w-auto max-w-full"
      >
        <div
          className="absolute inset-0 rounded-full opacity-70 blur-2xl"
          style={{ background: `radial-gradient(circle, ${lchToHex(l, c, h)}44 0%, transparent 70%)` }}
        />
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className="relative h-full w-full cursor-crosshair touch-none select-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
        />
        <AnimatePresence>
          {hover && (
            <motion.div
              key="hover-chip"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute z-10"
              style={{ left: hover.x, top: hover.y }}
            >
              <div className="glass flex -translate-x-1/2 -translate-y-[130%] items-center gap-2 rounded-lg px-2.5 py-1.5 shadow-lg">
                <span
                  className="h-4 w-4 rounded border border-white/30"
                  style={{ background: hover.hex }}
                />
                <span className="readout text-xs font-semibold text-white">{hover.hex}</span>
                <span className="readout text-[10px] text-mist">
                  L{hover.lch.l.toFixed(0)} C{hover.lch.c.toFixed(0)} h{hover.lch.h.toFixed(0)}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
