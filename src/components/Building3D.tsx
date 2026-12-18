import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { Move3d, RotateCw, ZoomIn, ZoomOut, Layers, Eye, EyeOff } from 'lucide-react';

/**
 * Software-rendered isometric massing model using HTML canvas.
 * Shows floor slabs, roof, facade window strips, and illustrative column
 * markers — with orbit (drag), zoom, and per-floor visibility toggling.
 * Illustrative only: not a structural design.
 */
export default function Building3D({
  width = 12,
  length = 15,
  floors = 2,
  heightPerFloor,
  rooms = 0,
  accent = '#2e90fa',
}: {
  width?: number;
  length?: number;
  floors?: number;
  heightPerFloor?: number;
  rooms?: number;
  accent?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [yaw, setYaw] = useState(0.7);
  const [pitch, setPitch] = useState(0.42);
  const [zoom, setZoom] = useState(1);
  const [auto, setAuto] = useState(true);
  const [hiddenFloors, setHiddenFloors] = useState<Set<number>>(new Set());
  const [showColumns, setShowColumns] = useState(true);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const { lang } = useI18n();

  // heightPerFloor defaults from explicit total height if provided by caller
  const floorH = heightPerFloor ?? 3.2;
  const totalH = floors * floorH;

  useEffect(() => {
    if (!auto) return;
    let raf = 0;
    const tick = () => {
      setYaw((y) => y + 0.004);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto]);

  // hide floors that no longer exist
  useEffect(() => {
    setHiddenFloors((prev) => {
      const next = new Set<number>();
      prev.forEach((f) => f < floors && next.add(f));
      return next;
    });
  }, [floors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width, H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const scale = Math.min(W, H) / (Math.max(width, length, totalH) * 2.1) * zoom;
    const cx = W / 2, cy = H / 2 + totalH * scale * 0.15;

    const project = (x: number, y: number, z: number): [number, number] => {
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const rx = x * cosY - y * sinY;
      const ry = x * sinY + y * cosY;
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      const sy = ry * cosP - z * sinP;
      const sz = ry * sinP + z * cosP;
      return [cx + rx * scale, cy - sy * scale];
    };

    const shade = (base: [number, number, number], f: number) =>
      `rgb(${Math.round(base[0] * f)},${Math.round(base[1] * f)},${Math.round(base[2] * f)})`;

    const drawQuad = (pts: [number, number][], color: string, stroke = true) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    };

    const hw = width / 2, hl = length / 2;

    // ── ground grid ──
    ctx.strokeStyle = 'rgba(46,144,250,0.10)';
    ctx.lineWidth = 0.5;
    const gridN = 6, gridSpan = Math.max(width, length) * 1.6;
    for (let i = -gridN; i <= gridN; i++) {
      const off = (i / gridN) * gridSpan;
      const a = project(off, -gridSpan, 0), b = project(off, gridSpan, 0);
      const c = project(-gridSpan, off, 0), d = project(gridSpan, off, 0);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
    }

    // ── base slab ──
    const slabC: [number, number, number] = [30, 41, 59];
    drawQuad([project(-hw - 0.4, -hl - 0.4, 0), project(hw + 0.4, -hl - 0.4, 0), project(hw + 0.4, hl + 0.4, 0), project(-hw - 0.4, hl + 0.4, 0)], shade(slabC, 1.1));

    // ── per-floor body: only draw visible floors, stacking hidden ones as slabs ──
    const faces = (z0: number, z1: number) => [
      { pts: [[-hw, hl, z0], [hw, hl, z0], [hw, hl, z1], [-hw, hl, z1]], f: 1.0 },
      { pts: [[hw, -hl, z0], [hw, hl, z0], [hw, hl, z1], [hw, -hl, z1]], f: 0.75 },
      { pts: [[-hw, -hl, z0], [hw, -hl, z0], [hw, -hl, z1], [-hw, -hl, z1]], f: 0.55 },
      { pts: [[-hw, -hl, z0], [-hw, hl, z0], [-hw, hl, z1], [-hw, -hl, z1]], f: 0.4 },
    ];
    const base: [number, number, number] = [26, 34, 52];

    for (let fl = 0; fl < floors; fl++) {
      const hidden = hiddenFloors.has(fl);
      const z0 = fl * floorH;
      const z1 = z0 + floorH;

      if (!hidden) {
        for (const face of faces(z0, z1)) {
          drawQuad(face.pts.map((v) => project(v[0], v[1], v[2])), shade(base, face.f));
        }
        // window strips on the two visible faces
        const wz1 = z0 + floorH * 0.25, wz2 = z0 + floorH * 0.72;
        const nWin = Math.max(3, Math.round(length / 1.8));
        for (let i = 0; i < nWin; i++) {
          const x1 = -hw + (i / nWin) * width + 0.18;
          const x2 = -hw + ((i + 0.6) / nWin) * width;
          drawQuad([project(x1, hl + 0.02, wz1), project(x2, hl + 0.02, wz1), project(x2, hl + 0.02, wz2), project(x1, hl + 0.02, wz2)], accent + 'd9', false);
          const y1 = -hl + (i / nWin) * length + 0.18;
          const y2 = -hl + ((i + 0.6) / nWin) * length;
          drawQuad([project(hw + 0.02, y1, wz1), project(hw + 0.02, y2, wz1), project(hw + 0.02, y2, wz2), project(hw + 0.02, y1, wz2)], accent + 'b3', false);
        }
      }

      // floor slab edge (drawn even when floor hidden, so the void reads as a slab)
      const slabPts = [project(-hw - 0.08, hl + 0.08, z1), project(hw + 0.08, hl + 0.08, z1), project(hw + 0.08, -hl - 0.08, z1), project(-hw - 0.08, -hl - 0.08, z1)];
      drawQuad(slabPts, hidden ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.25)');
    }

    // ── roof ──
    drawQuad([project(-hw, hl, totalH), project(hw, hl, totalH), project(hw, -hl, totalH), project(-hw, -hl, totalH)], 'rgba(100,116,139,0.35)');
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.2;
    const roofPts = [project(-hw, hl, totalH), project(hw, hl, totalH), project(hw, -hl, totalH), project(-hw, -hl, totalH), project(-hw, hl, totalH)];
    ctx.beginPath();
    ctx.moveTo(roofPts[0][0], roofPts[0][1]);
    for (let i = 1; i < roofPts.length; i++) ctx.lineTo(roofPts[i][0], roofPts[i][1]);
    ctx.stroke();

    // ── illustrative column markers at corners + midpoints of the grid ──
    if (showColumns) {
      const colXs = [-hw + 0.4, 0, hw - 0.4];
      const colYs = [-hl + 0.4, 0, hl - 0.4];
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(251,191,36,0.85)';
      for (const px of colXs) {
        for (const py of colYs) {
          // skip interior midpoints on very small plans to avoid clutter
          if (px === 0 && py === 0 && Math.min(width, length) < 8) continue;
          const a = project(px, py, 0);
          const b = project(px, py, totalH);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
          // cap dot
          ctx.fillStyle = 'rgba(251,191,36,0.95)';
          ctx.beginPath();
          ctx.arc(b[0], b[1], 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // room-count annotation
    if (rooms > 0) {
      const [tx, ty] = project(0, 0, totalH + 1.1);
      ctx.fillStyle = 'rgba(226,232,240,0.9)';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(rooms + (lang === 'ar' ? ' غرفة' : ' rooms'), tx, ty);
    }

    // soft glow above roof
    const [gx, gy] = project(0, 0, totalH + 0.8);
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, 60 * zoom);
    grad.addColorStop(0, 'rgba(46,144,250,0.18)');
    grad.addColorStop(1, 'rgba(46,144,250,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 60 * zoom, gy - 60 * zoom, 120 * zoom, 120 * zoom);
  }, [width, length, floors, totalH, rooms, yaw, pitch, zoom, accent, hiddenFloors, showColumns, lang]);

  const toggleFloor = (fl: number) => {
    setHiddenFloors((prev) => {
      const next = new Set(prev);
      if (next.has(fl)) next.delete(fl);
      else next.add(fl);
      return next;
    });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
      <canvas
        ref={canvasRef}
        className="h-[380px] w-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          setAuto(false);
          drag.current = { x: e.clientX, y: e.clientY };
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x;
          const dy = e.clientY - drag.current.y;
          setYaw((y) => y + dx * 0.008);
          setPitch((p) => Math.max(0.1, Math.min(1.2, p + dy * 0.006)));
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
      />

      {/* floor toggles */}
      <div className="absolute top-3 end-3 glass max-h-[300px] overflow-y-auto rounded-xl p-2">
        <div className="mb-1 flex items-center gap-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          <Layers className="h-3 w-3" />
          {lang === 'ar' ? 'الطوابق' : 'Floors'}
        </div>
        {Array.from({ length: floors }, (_, i) => floors - 1 - i).map((fl) => (
          <button
            key={fl}
            onClick={() => toggleFloor(fl)}
            className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] transition-colors ${
              hiddenFloors.has(fl) ? 'text-slate-500' : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            {hiddenFloors.has(fl) ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {lang === 'ar' ? `طابق ${fl + 1}` : `Floor ${fl + 1}`}
          </button>
        ))}
        <button
          onClick={() => setShowColumns(!showColumns)}
          className={`mt-1 flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] transition-colors ${
            showColumns ? 'text-amber-300' : 'text-slate-500'
          }`}
        >
          <span className="h-3 w-0.5 rounded bg-amber-400" />
          {lang === 'ar' ? 'الأعمدة' : 'Columns'}
        </button>
      </div>

      <div className="absolute bottom-3 end-3 flex gap-2">
        <button className="glass rounded-lg p-2 text-slate-300 hover:text-white" onClick={() => setZoom((z) => Math.min(2.5, z * 1.2))} aria-label="zoom in">
          <ZoomIn className="h-4 w-4" />
        </button>
        <button className="glass rounded-lg p-2 text-slate-300 hover:text-white" onClick={() => setZoom((z) => Math.max(0.4, z / 1.2))} aria-label="zoom out">
          <ZoomOut className="h-4 w-4" />
        </button>
        <button className="glass rounded-lg p-2 text-slate-300 hover:text-white" onClick={() => setAuto(!auto)} aria-label="toggle rotation">
          {auto ? <Move3d className="h-4 w-4" /> : <RotateCw className="h-4 w-4" />}
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-3 start-3 rounded-lg bg-black/40 px-2.5 py-1 text-[10px] text-amber-200/90">
        {lang === 'ar'
          ? 'توضيحي فقط — ليس تصميمًا إنشائيًا. العناصر الإنشائية تحتاج مراجعة مهندس مرخص.'
          : 'Illustrative only — not a structural design. Structural elements require review by a licensed engineer.'}
      </div>
      <div className="pointer-events-none absolute top-3 start-3 flex items-center gap-1.5 rounded-lg bg-black/40 px-2.5 py-1 text-[11px] text-slate-300">
        <Move3d className="h-3 w-3" />
        {lang === 'ar' ? 'اسحب للتدوير' : 'Drag to rotate'}
      </div>
    </div>
  );
}
