import { lazy, Suspense, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, Check, Copy, Download, Mail, Play } from "lucide-react";
import { HERO_METRICS, PROFILE } from "../data/portfolio";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Magnetic } from "./Magnetic";
import { Tilt3DCard } from "./Tilt3DCard";

const Hero3DOrb = lazy(() =>
  import("./Hero3DOrb").then((mod) => ({ default: mod.Hero3DOrb }))
);

interface HeroProps {
  onOpenResume: () => void;
  onReplayIntro: () => void;
}

export function Hero({ onOpenResume, onReplayIntro }: HeroProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();

  const firstWord = Array.from("Preetham");
  const lastWord = Array.from("MK");

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 10, y: ny * 8 });
  };

  return (
    <section
      id="top"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1320px] flex-col justify-between px-6 pt-10 pb-14 md:pt-14 md:pb-16"
    >
      <div className="my-auto grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        {/* Primary Visual Center: Oversized Name + 3D Orbital Portrait Lockup (7 columns) */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div>
            {/* Clean Unboxed Metadata Kicker */}
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-medium tracking-wide text-zinc-400 sm:text-sm"
            >
              <span>Computer Science Engineering Student</span>
              <span className="mx-2 text-cyan-400" aria-hidden="true">
                ·
              </span>
              <span>Full-Stack Developer</span>
              <span className="mx-2 text-cyan-400" aria-hidden="true">
                ·
              </span>
              <span>AI Enthusiast</span>
            </motion.p>

            {/* Interactive 3D Portrait with Orbital Rings + Sculptural Name */}
            <div className="mt-7 flex flex-col gap-8 sm:flex-row sm:items-center">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  transform: shouldReduceMotion
                    ? undefined
                    : `translate3d(${(-parallax.x * 0.45).toFixed(1)}px, ${(-parallax.y * 0.45).toFixed(1)}px, 0)`,
                  transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className="relative shrink-0 self-start sm:self-center"
              >
                <Tilt3DCard maxTilt={14} className="rounded-full">
                  <div
                    className="group/portrait relative h-32 w-32 sm:h-40 sm:w-40 md:h-44 md:w-44"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* Volumetric cyan/blue/violet aura */}
                    <div
                      aria-hidden="true"
                      className="absolute -inset-4 rounded-full bg-gradient-to-tr from-cyan-400/35 via-blue-500/25 to-violet-500/35 blur-xl opacity-85 transition-opacity duration-300 group-hover/portrait:opacity-100"
                    />
                    {/* 3D Tilted Orbital Ring 1 */}
                    <div
                      aria-hidden="true"
                      style={{
                        transform: "perspective(520px) rotateX(68deg) rotateY(-18deg)",
                      }}
                      className="pointer-events-none absolute -inset-4 rounded-full border border-cyan-400/45 shadow-[0_0_16px_rgba(34,211,238,0.25)]"
                    />
                    {/* 3D Tilted Orbital Ring 2 */}
                    <div
                      aria-hidden="true"
                      style={{
                        transform: "perspective(520px) rotateX(-64deg) rotateY(22deg)",
                      }}
                      className="pointer-events-none absolute -inset-5 rounded-full border border-violet-400/35 shadow-[0_0_16px_rgba(139,92,246,0.2)]"
                    />
                    {/* Animated conic luminous border ring */}
                    <div
                      aria-hidden="true"
                      className="halo-spin absolute -inset-[3px] rounded-full bg-[conic-gradient(from_0deg,rgba(34,211,238,0.9),rgba(59,130,246,0.25),rgba(139,92,246,0.85),rgba(34,211,238,0.18),rgba(34,211,238,0.9))] p-[2px]"
                    >
                      <div className="h-full w-full rounded-full bg-[#06070c]" />
                    </div>
                    <div
                      style={{ transform: "translateZ(20px)" }}
                      className="relative h-full w-full overflow-hidden rounded-full border border-cyan-300/45 ring-1 ring-inset ring-white/15 shadow-[0_14px_38px_rgba(34,211,238,0.24)] transition-transform duration-300 group-hover/portrait:scale-[1.03]"
                    >
                      <img
                        src={PROFILE.portraitImage}
                        alt="Preetham MK profile portrait"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.dataset.fallbackApplied) return;
                          img.dataset.fallbackApplied = "1";
                          img.src = PROFILE.portraitFallbackImage;
                        }}
                        style={{ transformOrigin: "47% 42%" }}
                        className="h-full w-full scale-[2.05] object-cover object-[47%_42%] contrast-[1.04]"
                      />
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>

              <div className="min-w-0">
                <h1
                  aria-label={PROFILE.name}
                  className="font-display text-[clamp(3.25rem,7.8vw,6.25rem)] font-extrabold leading-[0.92] tracking-[-0.035em] text-zinc-50 drop-shadow-[0_12px_32px_rgba(37,99,235,0.22)]"
                >
                  <span className="block">
                    {firstWord.map((char, idx) => (
                      <motion.span
                        key={`f-${char}-${idx}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 24, rotateX: -25 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{
                          duration: 0.42,
                          delay: shouldReduceMotion ? 0 : 0.08 + idx * 0.032,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="inline-block"
                      >
                        {char}
                      </motion.span>
                    ))}
                  </span>
                  <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                    {lastWord.map((char, idx) => (
                      <motion.span
                        key={`l-${char}-${idx}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 24, rotateX: -25 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{
                          duration: 0.42,
                          delay: shouldReduceMotion ? 0 : 0.36 + idx * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="inline-block"
                      >
                        {char}
                      </motion.span>
                    ))}
                  </span>
                </h1>
              </div>
            </div>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 max-w-2xl font-display text-2xl font-medium leading-snug text-zinc-200 sm:text-[1.85rem] [text-wrap:balance]"
            >
              {PROFILE.tagline}
            </motion.p>

            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400"
            >
              {PROFILE.bio}
            </motion.p>
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-6 pt-2"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href="#projects"
                  className="group relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 p-[1px] text-sm font-semibold text-white shadow-[0_10px_28px_rgba(37,99,235,0.42)] hover:shadow-[0_12px_36px_rgba(56,189,248,0.52)] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <span className="inline-flex h-full items-center gap-2 rounded-[7px] bg-zinc-950/35 px-5 transition-colors group-hover:bg-transparent">
                    <span>Explore Projects</span>
                    <ArrowDownRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </a>
              </Magnetic>

              <Magnetic>
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-5 text-sm font-medium text-zinc-200 shadow-[0_8px_20px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-cyan-500/45 hover:bg-zinc-800/80 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV</span>
                </button>
              </Magnetic>

              <Magnetic>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-cyan-500/35 bg-zinc-950/85 px-4 text-sm font-medium text-cyan-200 shadow-[0_8px_20px_rgba(0,0,0,0.35)] hover:border-cyan-400/70 hover:bg-cyan-950/35 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <Play className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Watch Intro</span>
                </button>
              </Magnetic>

              <Magnetic>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 px-4 text-sm font-medium text-zinc-300 shadow-[0_8px_20px_rgba(0,0,0,0.35)] hover:border-blue-500/45 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  title="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      <span className="text-cyan-400">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                      <span className="font-mono text-xs">{PROFILE.email}</span>
                    </>
                  )}
                </button>
              </Magnetic>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-zinc-800/75 pt-4">
              <span className="text-xs font-medium text-zinc-500">Connect</span>
              <div className="flex items-center gap-2.5">
                <Magnetic strength={0.25}>
                  <motion.a
                    whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.06 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Preetham MK on GitHub"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-300 shadow-[0_6px_16px_rgba(0,0,0,0.35)] hover:border-cyan-400/50 hover:text-white hover:shadow-[0_0_16px_rgba(34,211,238,0.22)] transition-colors"
                  >
                    <GithubIcon className="h-4 w-4" />
                  </motion.a>
                </Magnetic>
                <Magnetic strength={0.25}>
                  <motion.a
                    whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.06 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Preetham MK on LinkedIn"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-300 shadow-[0_6px_16px_rgba(0,0,0,0.35)] hover:border-blue-400/50 hover:text-white hover:shadow-[0_0_16px_rgba(59,130,246,0.22)] transition-colors"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                  </motion.a>
                </Magnetic>
                <Magnetic strength={0.25}>
                  <motion.a
                    whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.06 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                    href={`mailto:${PROFILE.email}`}
                    aria-label="Email Preetham MK"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-300 shadow-[0_6px_16px_rgba(0,0,0,0.35)] hover:border-violet-400/50 hover:text-white hover:shadow-[0_0_16px_rgba(139,92,246,0.22)] transition-colors"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </motion.a>
                </Magnetic>
              </div>
              <span className="hidden text-xs text-zinc-500 sm:inline">
                {PROFILE.location}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Interactive 3D Architecture Viewport (5 columns) */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transform: shouldReduceMotion
              ? undefined
              : `translate3d(${(parallax.x * 0.5).toFixed(1)}px, ${(parallax.y * 0.5).toFixed(1)}px, 0)`,
            transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="lg:col-span-5"
        >
          <Suspense
            fallback={
              <div className="flex h-[390px] items-center justify-center rounded-2xl border border-zinc-800/80 bg-[#080a12] sm:h-[450px] lg:h-[490px]">
                <span className="font-mono text-xs text-zinc-500">
                  Loading 3D Architecture…
                </span>
              </div>
            }
          >
            <Hero3DOrb />
          </Suspense>
        </motion.div>
      </div>

      {/* Full-width 4-column 3D Glassmorphic Metric Pedestals below Hero Split */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5"
      >
        {HERO_METRICS.map((metric) => (
          <Tilt3DCard key={metric.label} maxTilt={6}>
            <div className="flex h-full flex-col gap-1 rounded-2xl border border-zinc-800/85 bg-zinc-900/45 p-4 backdrop-blur-md">
              <span className="text-xs font-medium text-zinc-400">{metric.label}</span>
              <span className="font-mono text-xl font-semibold tracking-tight text-zinc-50 tabular-nums sm:text-2xl">
                {metric.value}
              </span>
              <span className="text-xs text-zinc-400">{metric.detail}</span>
            </div>
          </Tilt3DCard>
        ))}
      </motion.div>
    </section>
  );
}
