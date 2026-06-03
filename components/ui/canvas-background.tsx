"use client";
import { useEffect, useRef } from "react";

export default function CanvasBackground({ dark = false }: { dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let running = true;
    let started = false;
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    const cfg = { friction: 0.5, trails: 80, size: 50, dampening: 0.025, tension: 0.99 };

    let oscPhase = Math.random() * 2 * Math.PI;
    const oscOffset = dark ? 195 : 82;   // night: cyan-blue, day: sage-green
    function oscUpdate() {
      oscPhase += 0.0015;
      return oscOffset + Math.sin(oscPhase) * 22;
    }

    interface Nd { x: number; y: number; vx: number; vy: number; }
    type Ln = { update(): void; draw(): void };

    function makeLine(spring: number): Ln {
      const s = spring + 0.1 * Math.random() - 0.05;
      const fr = cfg.friction + 0.01 * Math.random() - 0.005;
      const nodes: Nd[] = Array.from({ length: cfg.size }, () => ({
        x: pos.x, y: pos.y, vx: 0, vy: 0,
      }));
      return {
        update() {
          let e = s, t = nodes[0];
          t.vx += (pos.x - t.x) * e;
          t.vy += (pos.y - t.y) * e;
          for (let i = 0; i < nodes.length; i++) {
            t = nodes[i];
            if (i > 0) {
              const n = nodes[i - 1];
              t.vx += (n.x - t.x) * e; t.vy += (n.y - t.y) * e;
              t.vx += n.vx * cfg.dampening; t.vy += n.vy * cfg.dampening;
            }
            t.vx *= fr; t.vy *= fr; t.x += t.vx; t.y += t.vy; e *= cfg.tension;
          }
        },
        draw() {
          let nx = nodes[0].x, ny = nodes[0].y;
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          for (let a = 1, o = nodes.length - 2; a < o; a++) {
            const ea = nodes[a], tb = nodes[a + 1];
            nx = 0.5 * (ea.x + tb.x); ny = 0.5 * (ea.y + tb.y);
            ctx.quadraticCurveTo(ea.x, ea.y, nx, ny);
          }
          const el = nodes[nodes.length - 2], tl = nodes[nodes.length - 1];
          ctx.quadraticCurveTo(el.x, el.y, tl.x, tl.y);
          ctx.stroke();
          ctx.closePath();
        },
      };
    }

    let lines: Ln[] = [];
    function initLines() {
      lines = Array.from({ length: cfg.trails }, (_, i) =>
        makeLine(0.45 + (i / cfg.trails) * 0.025)
      );
    }

    function render() {
      if (!running) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      const hue = Math.round(oscUpdate());
      if (dark) {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `hsla(${hue},85%,65%,0.022)`;
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = `hsla(${hue},65%,28%,0.032)`;
      }
      ctx.lineWidth = 10;
      for (const line of lines) { line.update(); line.draw(); }
      requestAnimationFrame(render);
    }

    function onMove(e: MouseEvent) {
      pos.x = e.clientX; pos.y = e.clientY;
      if (!started) { started = true; initLines(); render(); }
    }
    // Toxunuş: mövqeyi izlə, AMMA preventDefault ETMƏ — yoxsa səhifə scroll olmur
    function onTouch(e: TouchEvent) {
      if (e.touches.length > 0) {
        pos.x = e.touches[0].clientX; pos.y = e.touches[0].clientY;
      }
      if (!started) { started = true; initLines(); render(); }
    }
    function resize() {
      ctx.canvas.width = window.innerWidth;
      ctx.canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("mousemove", onMove);
    // passive: true → brauzer scroll-u blok edə bilməyəcəyimizi bilir, performans da yaxşılaşır
    document.addEventListener("touchmove", onTouch, { passive: true });
    document.addEventListener("touchstart", onTouch, { passive: true });

    return () => {
      running = false;
      window.removeEventListener("resize", resize);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("touchmove", onTouch);
      document.removeEventListener("touchstart", onTouch);
    };
  }, [dark]);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 0 }}
    />
  );
}
