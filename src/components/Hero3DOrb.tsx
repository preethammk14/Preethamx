import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  createHologramScene,
  type HologramSceneController,
  type OrbViewMode,
} from "./three/hologramScene";

const MODES: { id: OrbViewMode; label: string }[] = [
  { id: "composite", label: "All" },
  { id: "arch", label: "Arch" },
  { id: "holo", label: "Holo" },
  { id: "chrome", label: "Chrome" },
];

export function Hero3DOrb() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HologramSceneController | null>(null);
  const [mode, setMode] = useState<OrbViewMode>("composite");
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    const cardEl = cardRef.current;
    if (!container) return;

    const controller = createHologramScene(container);
    if (!controller) {
      setWebglUnavailable(true);
      return;
    }

    controllerRef.current = controller;

    const updateScroll = () => {
      const heroSpan = Math.max(window.innerHeight * 0.9, 560);
      const progress = Math.min(1, Math.max(0, window.scrollY / heroSpan));
      controller.setScrollProgress(progress);
    };

    let observer: IntersectionObserver | null = null;
    if (cardEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setInView(entry.isIntersecting);
        },
        { threshold: 0.05 }
      );
      observer.observe(cardEl);
    }

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScroll);
      observer?.disconnect();
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.setPaused(paused || !inView);
  }, [paused, inView]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    controllerRef.current?.setPointer(nx, ny);
  };

  const handlePointerLeave = () => {
    controllerRef.current?.setPointer(0, 0);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex h-full w-full select-none flex-col justify-between overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#080a12] shadow-[0_28px_80px_rgba(2,6,23,0.78),0_0_48px_rgba(56,189,248,0.12)]"
    >
      {/* Solid matte header strip (zero backdrop-blur over WebGL) */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 bg-[#080a12] px-5 py-3 text-xs text-zinc-400">
        <span className="font-mono tracking-tight text-zinc-200">
          Interactive 3D Architecture
        </span>
        <span className="font-mono text-zinc-500">Drag to Rotate</span>
      </div>

      {/* Prominent Three.js WebGL Mount */}
      <div className="relative h-[330px] sm:h-[390px] lg:h-[430px] bg-[#080a12]">
        <div
          ref={mountRef}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />

        {webglUnavailable && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-24 w-24 rounded-full border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-blue-500/15 to-violet-500/25 shadow-[0_0_36px_rgba(56,189,248,0.22)]" />
              <p className="text-xs font-mono text-zinc-400">
                3D Spatial Sculpture
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Control Dock */}
      <div className="flex items-center justify-between gap-2 border-t border-zinc-800/80 bg-[#080a12] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === item.id
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => controllerRef.current?.resetView()}
            aria-label="Reset 3D camera view"
            title="Reset view"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>
    </div>
  );
}
