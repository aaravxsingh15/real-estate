"use client";
import { useEffect, useRef } from "react";
import { LOCALITIES } from "@/data/localities";

// Approximate positions (lat, lng) of each micro-market, used to lay out the
// point cloud like a map of Lucknow. Decorative only.
const COORDS: Record<string, [number, number]> = {
  hazratganj: [26.85, 80.947], "gomti-nagar": [26.855, 81.0], "gomti-nagar-ext": [26.8, 81.02], "shaheed-path": [26.775, 80.99],
  "indira-nagar": [26.88, 80.995], aliganj: [26.895, 80.94], kapoorthala: [26.885, 80.948], mahanagar: [26.873, 80.962],
  aminabad: [26.845, 80.925], alambagh: [26.815, 80.9], ashiyana: [26.79, 80.925], charbagh: [26.83, 80.92],
  jankipuram: [26.925, 80.94], rajajipuram: [26.84, 80.87], "faizabad-road": [26.88, 81.05], "raebareli-road": [26.74, 80.95],
  "sitapur-road": [26.955, 80.93], "transport-nagar": [26.78, 80.88], nishatganj: [26.865, 80.955], "vrindavan-yojna": [26.758, 80.962],
};
const CENTER: [number, number] = [26.85, 80.955];
const SCALE = 520; // world units per degree

type P = { x: number; y: number; z: number; a: number; hot: boolean };

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function buildPoints(): { pts: P[]; labels: { name: string; x: number; y: number; z: number }[] } {
  const r = rng(42);
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  const pts: P[] = [];
  const labels: { name: string; x: number; y: number; z: number }[] = [];
  for (const l of LOCALITIES) {
    const c = COORDS[l.id];
    if (!c) continue;
    const cx = (c[1] - CENTER[1]) * SCALE;
    const cz = -(c[0] - CENTER[0]) * SCALE;
    const n = Math.round(60 + l.footfall * 22);
    const spread = 4 + l.largeFormat * 0.6;
    for (let i = 0; i < n; i++) {
      const x = cx + gauss() * spread;
      const z = cz + gauss() * spread;
      // towers: commercial maturity makes taller clusters
      const h = Math.abs(gauss()) * (2 + l.commercialMaturity * 1.6) * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * (spread * 1.3) ** 2));
      pts.push({ x, y: h, z, a: 0.35 + r() * 0.65, hot: false });
    }
    // marker column
    for (let k = 0; k < 18; k++) pts.push({ x: cx, y: 22 + k * 1.1, z: cz, a: 0.9, hot: true });
    labels.push({ name: l.name.split(" (")[0].split(" /")[0], x: cx, y: 44, z: cz });
  }
  // River Gomti: a soft curve of points through the city, NW to SE
  for (let t = 0; t <= 1; t += 0.0035) {
    const x = -48 + t * 110 + Math.sin(t * 7) * 6;
    const z = -40 + t * 62 + Math.cos(t * 5) * 8;
    pts.push({ x: x + (r() - 0.5) * 2, y: 0, z: z + (r() - 0.5) * 2, a: 0.5, hot: true });
  }
  // ambient dust
  for (let i = 0; i < 500; i++) pts.push({ x: (r() - 0.5) * 140, y: 0, z: (r() - 0.5) * 140, a: 0.15 + r() * 0.2, hot: false });
  return { pts, labels };
}

export default function PointCloud({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const { pts, labels } = buildPoints();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = -0.6;
    let drag: number | null = null;
    let raf = 0;
    let w = 0, h = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const monoFamily = getComputedStyle(document.body).getPropertyValue("--font-jetbrains").trim() || "ui-monospace, monospace";

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const tilt = 0.42;
    const project = (x: number, y: number, z: number) => {
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const rx = x * ca - z * sa;
      const rz = x * sa + z * ca;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const ry = y * ct - rz * st;
      const rz2 = y * st + rz * ct;
      const d = 190;
      const s = (Math.min(w, h * 1.6) / 120) * (d / (d + rz2));
      return { sx: w / 2 + rx * s, sy: h * 0.6 - ry * s, s, depth: rz2 };
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // perspective ground grid
      ctx.lineWidth = 1;
      for (let i = -70; i <= 70; i += 10) {
        for (const [ax, az, bx, bz] of [[i, -70, i, 70], [-70, i, 70, i]]) {
          const a = project(ax, 0, az), b = project(bx, 0, bz);
          ctx.strokeStyle = "rgba(255,255,255,0.06)";
          ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
        }
      }
      for (const p of pts) {
        const q = project(p.x, p.y, p.z);
        const fade = Math.max(0.15, Math.min(1, 1.2 - q.depth / 140));
        ctx.fillStyle = p.hot ? `rgba(76,201,194,${p.a * fade})` : `rgba(241,244,244,${p.a * fade})`;
        const size = Math.max(0.7, q.s * 0.28);
        ctx.fillRect(q.sx, q.sy, size, size);
      }
      ctx.font = `500 10px ${monoFamily}`;
      ctx.textAlign = "center";
      for (const l of labels) {
        const q = project(l.x, l.y, l.z);
        const fade = Math.max(0.2, Math.min(0.85, 1.1 - q.depth / 140));
        ctx.fillStyle = `rgba(162,170,173,${fade})`;
        ctx.fillText(l.name.toUpperCase(), q.sx, q.sy - 4);
      }
      if (!reduce && drag === null) angle += 0.0012;
      raf = requestAnimationFrame(draw);
    };
    draw();

    const down = (e: PointerEvent) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (drag !== null) { angle += (e.clientX - drag) * 0.006; drag = e.clientX; } };
    const up = () => { drag = null; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return <canvas ref={ref} className={`h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ${className}`} aria-label="Point cloud map of Lucknow micro-markets" />;
}
