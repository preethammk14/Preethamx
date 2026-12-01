import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

interface BgParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  size: number;
  color: string;
}

const PARTICLE_PALETTE = [
  "56, 189, 248",  // electric cyan
  "59, 130, 246",  // electric blue
  "139, 92, 246",  // subtle purple
  "226, 232, 240", // silver
];

export function AmbientBackground() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const dynamicBackground = useTransform(
    scrollYProgress,
    [0, 0.25, 0.58, 0.85, 1],
    ["#06070c", "#080e20", "#0a1129", "#090d22", "#06070c"]
  );

  const waveAY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const waveBY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const shardAY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const gridOpacity = useTransform(scrollYProgress, [0, 0.35], [0.42, 0.14]);

  useEffect(() => {
    const el = glowRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const particleCount = isCoarsePointer ? 28 : 64;

    const particles: BgParticle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.2 - 0.06,
      depth: 0.35 + Math.random() * 0.9,
      size: 0.75 + Math.random() * 1.5,
      color: PARTICLE_PALETTE[i % PARTICLE_PALETTE.length],
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetX = width * 0.58;
    let targetY = height * 0.3;
    let currentX = targetX;
    let currentY = targetY;
    let lastScrollY = window.scrollY;
    let rafId = 0;

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = `rgba(${p.color}, ${(0.16 + p.depth * 0.3).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawStaticFrame();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      const scrollDelta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;

      if (el && !isCoarsePointer) {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        el.style.transform = `translate3d(${currentX - 320}px, ${currentY - 320}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx * p.depth;
        p.y += p.vy * p.depth - scrollDelta * 0.16 * p.depth;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.fillStyle = `rgba(${p.color}, ${(0.14 + p.depth * 0.34).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + p.depth * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    if (!isCoarsePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <motion.div
      aria-hidden="true"
      style={{ backgroundColor: shouldReduceMotion ? "#06070c" : dynamicBackground }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle 3D perspective horizon plane for instant spatial depth */}
      <motion.div
        style={{ opacity: shouldReduceMotion ? 0.25 : gridOpacity }}
        className="absolute inset-x-0 bottom-0 h-[56vh] overflow-hidden"
      >
        <div
          className="h-[180%] w-full origin-bottom"
          style={{
            transform: "perspective(680px) rotateX(68deg)",
            backgroundImage:
              "linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 65%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 65%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 78%)",
          }}
        />
      </motion.div>

      {/* Deep-navy, electric cyan, and subtle purple volumetric atmospheres */}
      <motion.div
        style={{ y: shouldReduceMotion ? 0 : waveAY }}
        className="ambient-wave-a absolute -top-56 -left-36 h-[600px] w-[600px] rounded-full bg-blue-700/18 blur-[140px]"
      />
      <motion.div
        style={{ y: shouldReduceMotion ? 0 : waveBY }}
        className="ambient-wave-b absolute top-[28%] -right-44 h-[540px] w-[540px] rounded-full bg-violet-700/16 blur-[150px]"
      />
      <div className="ambient-wave-c absolute -bottom-52 left-[24%] h-[500px] w-[640px] rounded-full bg-cyan-600/14 blur-[150px]" />

      {/* Moving 3D depth particle starfield */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Floating 3D glass architectural planes */}
      <motion.div
        style={{
          y: shouldReduceMotion ? 0 : shardAY,
          transform: "perspective(800px) rotateX(18deg) rotateY(22deg)",
        }}
        className="float-shard-a absolute top-[18%] left-[5%] hidden h-24 w-24 rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.06] to-transparent shadow-[0_12px_30px_rgba(34,211,238,0.08)] lg:block"
      />
      <div
        style={{
          transform: "perspective(800px) rotateX(-16deg) rotateY(-24deg)",
        }}
        className="float-shard-b absolute top-[58%] right-[6%] hidden h-28 w-28 rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.07] to-transparent shadow-[0_12px_30px_rgba(139,92,246,0.08)] lg:block"
      />

      {/* Cursor-following volumetric glow */}
      <div
        ref={glowRef}
        className="hidden h-[640px] w-[640px] rounded-full opacity-80 blur-[96px] md:block will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(37,99,235,0.16) 0%, rgba(139,92,246,0.09) 42%, rgba(6,7,12,0) 74%)",
        }}
      />

      {/* Subtle grain overlay */}
      <div className="film-grain absolute inset-0 opacity-[0.03] mix-blend-soft-light" />
    </motion.div>
  );
}
