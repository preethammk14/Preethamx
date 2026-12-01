import { useEffect, useRef } from "react";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  twinkle: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const SPARK_COLORS = [
  "56, 189, 248",  // cyan-400
  "96, 165, 250",  // blue-400
  "165, 180, 252", // indigo-300
  "226, 232, 240", // silver-200
];

export function MagicalCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion || isCoarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particles: SparkParticle[] = [];
    const ripples: ClickRipple[] = [];
    let rafId = 0;
    let running = false;
    let disabledByTouch = false;

    let cursorX = -100;
    let cursorY = -100;
    let smoothX = -100;
    let smoothY = -100;
    let lastSpawnX = -100;
    let lastSpawnY = -100;
    let pointerActive = false;

    const spawnParticle = (
      x: number,
      y: number,
      speedScale = 1,
      sizeScale = 1
    ) => {
      if (particles.length > 72) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.25 + Math.random() * 0.95) * speedScale;
      particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.15,
        size: (0.9 + Math.random() * 1.6) * sizeScale,
        alpha: 0.72 + Math.random() * 0.25,
        decay: 0.022 + Math.random() * 0.018,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        twinkle: Math.random() * Math.PI * 2,
      });
    };

    const startLoop = () => {
      if (running || disabledByTouch) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      if (disabledByTouch) {
        running = false;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (pointerActive) {
        smoothX += (cursorX - smoothX) * 0.24;
        smoothY += (cursorY - smoothY) * 0.24;

        // Subtle luminous precision aura around pointer
        const aura = ctx.createRadialGradient(
          smoothX,
          smoothY,
          0,
          smoothX,
          smoothY,
          16
        );
        aura.addColorStop(0, "rgba(56, 189, 248, 0.22)");
        aura.addColorStop(0.5, "rgba(59, 130, 246, 0.08)");
        aura.addColorStop(1, "rgba(59, 130, 246, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click burst ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.22;
        r.alpha -= 0.036;
        if (r.alpha <= 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glitter sparkle particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.018;
        p.vx *= 0.985;
        p.twinkle += 0.22;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = 0.7 + 0.3 * Math.sin(p.twinkle);
        const a = Math.max(0, p.alpha * flicker);

        // Core sparkle
        ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Delicate 4-point star glint on larger particles
        if (p.size > 1.45 && a > 0.28) {
          const arm = p.size * 2.4;
          ctx.strokeStyle = `rgba(${p.color}, ${(a * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
      }

      const settled =
        Math.abs(cursorX - smoothX) < 0.25 && Math.abs(cursorY - smoothY) < 0.25;
      if (particles.length > 0 || ripples.length > 0 || (pointerActive && !settled)) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        disabledByTouch = true;
        ctx.clearRect(0, 0, width, height);
        return;
      }
      if (!pointerActive) {
        smoothX = e.clientX;
        smoothY = e.clientY;
        lastSpawnX = e.clientX;
        lastSpawnY = e.clientY;
      }
      pointerActive = true;
      cursorX = e.clientX;
      cursorY = e.clientY;

      const dist = Math.hypot(cursorX - lastSpawnX, cursorY - lastSpawnY);
      if (dist > 7) {
        const count = dist > 28 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          spawnParticle(cursorX, cursorY, 0.75, 0.95);
        }
        lastSpawnX = cursorX;
        lastSpawnY = cursorY;
      }
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerActive = true;
      cursorX = e.clientX;
      cursorY = e.clientY;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 3,
        maxRadius: 28,
        alpha: 0.65,
      });
      for (let i = 0; i < 10; i++) {
        spawnParticle(e.clientX, e.clientY, 1.85, 1.1);
      }
      startLoop();
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 no-print"
    />
  );
}
