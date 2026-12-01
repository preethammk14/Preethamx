import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FastForward, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { PROFILE, PROJECTS } from "../data/portfolio";

interface CinematicIntroProps {
  open: boolean;
  onComplete: () => void;
}

const TOTAL_DURATION_MS = 14000;

const CHAPTERS = [
  { id: "title", label: "01 Title", startMs: 0, endMs: 3200 },
  { id: "craft", label: "02 Craft", startMs: 3200, endMs: 6600 },
  { id: "projects", label: "03 Showcase", startMs: 6600, endMs: 12000 },
  { id: "finale", label: "04 Reveal", startMs: 12000, endMs: TOTAL_DURATION_MS },
] as const;

function formatClock(ms: number) {
  const sec = Math.max(0, Math.min(Math.round(TOTAL_DURATION_MS / 1000), Math.floor(ms / 1000)));
  return `00:${String(sec).padStart(2, "0")}`;
}

export function CinematicIntro({ open, onComplete }: CinematicIntroProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [exiting, setExiting] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const stopAmbientAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
      } catch {
        // Ignore teardown timing edge cases
      }
      window.setTimeout(() => {
        try {
          void ctx.close();
        } catch {
          // Ignore already-closed contexts
        }
      }, 220);
    }
    audioCtxRef.current = null;
    masterGainRef.current = null;
  }, []);

  const startAmbientAudio = useCallback(() => {
    if (audioCtxRef.current) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.075, ctx.currentTime + 0.8);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      // Warm cinematically spaced D-minor / suspended chord harmonics
      const freqs = [73.42, 110.0, 146.83, 220.0];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const voiceGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        voiceGain.gain.setValueAtTime(0.24 / freqs.length, ctx.currentTime);
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start();
      });

      filter.connect(master);
      master.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    } catch {
      // Browser audio playback unavailable
    }
  }, []);

  const triggerExit = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    stopAmbientAudio();
    window.setTimeout(() => {
      onComplete();
    }, 520);
  }, [onComplete, stopAmbientAudio]);

  // Reset timeline cleanly whenever opened
  useEffect(() => {
    if (!open) {
      stopAmbientAudio();
      return;
    }
    completedRef.current = false;
    setElapsedMs(0);
    setPaused(false);
    setExiting(false);
    setSoundEnabled(false);

    return () => {
      stopAmbientAudio();
    };
  }, [open, stopAmbientAudio]);

  // Playback clock loop
  useEffect(() => {
    if (!open || paused || exiting) {
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(64, now - lastFrameRef.current);
      lastFrameRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_MS) {
          window.setTimeout(triggerExit, 0);
          return TOTAL_DURATION_MS;
        }
        return next;
      });

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [open, paused, exiting, triggerExit]);

  // Lock background scroll and allow Escape / Space playback controls while open
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        triggerExit();
      } else if (e.code === "Space") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, triggerExit]);

  const toggleSound = () => {
    if (soundEnabled) {
      stopAmbientAudio();
      setSoundEnabled(false);
    } else {
      startAmbientAudio();
      setSoundEnabled(true);
    }
  };

  const activeChapter = useMemo(() => {
    return (
      CHAPTERS.find((c) => elapsedMs >= c.startMs && elapsedMs < c.endMs) ??
      CHAPTERS[CHAPTERS.length - 1]
    );
  }, [elapsedMs]);

  const activeShowcaseProject = useMemo(() => {
    const showcaseChapter = CHAPTERS[2];
    if (elapsedMs < showcaseChapter.startMs) return PROJECTS[0];
    const span = showcaseChapter.endMs - showcaseChapter.startMs;
    const localProgress = Math.min(
      0.999,
      Math.max(0, (elapsedMs - showcaseChapter.startMs) / span)
    );
    const idx = Math.min(PROJECTS.length - 1, Math.floor(localProgress * PROJECTS.length));
    return PROJECTS[idx];
  }, [elapsedMs]);

  const progressPct = Math.min(100, (elapsedMs / TOTAL_DURATION_MS) * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Preetham MK Cinematic Video Introduction"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#04050a] text-zinc-100 select-none"
        >
          {/* Ambient Anamorphic Lighting Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <motion.div
              animate={{
                scale: [1, 1.08, 1],
                x: ["-6%", "4%", "-2%"],
              }}
              transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
              className="absolute -top-24 left-1/4 h-[520px] w-[720px] rounded-full bg-gradient-to-tr from-cyan-500/18 via-blue-600/20 to-violet-600/18 blur-[120px]"
            />
            <div className="film-grain absolute inset-0 opacity-[0.045]" />
            {/* Perspective Horizon Grid Line */}
            <div
              style={{
                transform: "perspective(760px) rotateX(70deg)",
                transformOrigin: "center bottom",
                backgroundImage:
                  "linear-gradient(to right, rgba(56,189,248,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)",
                backgroundSize: "72px 72px",
                maskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 90%, black 15%, transparent 78%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 90%, black 15%, transparent 78%)",
              }}
              className="absolute inset-x-[-20%] bottom-0 h-[55%]"
            />
          </div>

          {/* Top Anamorphic Cinema Letterbox Bar */}
          <motion.header
            initial={{ y: 0 }}
            animate={{ y: exiting ? "-100%" : 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 flex h-16 sm:h-20 shrink-0 items-center justify-between border-b border-zinc-800/70 bg-black/95 px-6 sm:px-10"
          >
            <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
              <span className="text-cyan-400">{activeChapter.label}</span>
              <span aria-hidden="true">·</span>
              <span className="hidden sm:inline text-zinc-300">{PROFILE.name}</span>
            </div>

            <button
              type="button"
              onClick={triggerExit}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-700/90 bg-zinc-900/90 px-4 text-xs font-semibold text-zinc-100 hover:border-cyan-400/60 hover:bg-zinc-800 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <span>Skip Intro</span>
              <FastForward className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            </button>
          </motion.header>

          {/* Main 16:9 Cinema Stage */}
          <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-8">
            <AnimatePresence mode="wait">
              {/* SCENE 1: Studio Portrait & Opening Title */}
              {activeChapter.id === "title" && (
                <motion.div
                  key="scene-title"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 text-center md:flex-row md:items-center md:justify-center md:gap-12 md:text-left"
                >
                  {/* Widescreen Portrait Still with Slow Camera Motion */}
                  <div className="relative shrink-0">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-5 rounded-full bg-gradient-to-tr from-cyan-400/35 via-blue-500/25 to-violet-500/35 blur-2xl"
                    />
                    <div
                      aria-hidden="true"
                      style={{ transform: "perspective(600px) rotateX(68deg) rotateY(-18deg)" }}
                      className="pointer-events-none absolute -inset-4 rounded-full border border-cyan-400/50"
                    />
                    <div className="relative h-40 w-40 overflow-hidden rounded-full border border-cyan-300/45 shadow-[0_20px_60px_rgba(34,211,238,0.28)] sm:h-52 sm:w-52">
                      <div className="ken-burns-slow h-full w-full">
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
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-cyan-500/10" />
                    </div>
                  </div>

                  <div className="max-w-2xl">
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.12 }}
                      className="font-mono text-xs tracking-wider text-cyan-400"
                    >
                      Developer Introduction · Shivamogga, India
                    </motion.p>
                    <motion.h1
                      initial={{ opacity: 0, y: 18, letterSpacing: "0.06em" }}
                      animate={{ opacity: 1, y: 0, letterSpacing: "-0.03em" }}
                      transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-3 font-display text-5xl font-extrabold text-zinc-50 sm:text-7xl"
                    >
                      {PROFILE.name}
                    </motion.h1>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.42 }}
                      className="mt-4 text-sm font-medium text-zinc-300 sm:text-base"
                    >
                      {PROFILE.headline}
                    </motion.p>
                  </div>
                </motion.div>
              )}

              {/* SCENE 2: Craft & Engineering Statement */}
              {activeChapter.id === "craft" && (
                <motion.div
                  key="scene-craft"
                  initial={{ opacity: 0, scale: 0.95, rotateX: 6 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformPerspective: 1000 }}
                  className="mx-auto max-w-4xl text-center"
                >
                  <p className="font-mono text-xs tracking-wider text-blue-400">
                    B.E. Computer Science Engineering · CodeAlpha Intern
                  </p>
                  <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-zinc-50 sm:text-5xl md:text-6xl [text-wrap:balance]">
                    {PROFILE.tagline}
                  </h2>
                  <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {PROFILE.bio}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-xs text-cyan-300 sm:text-sm">
                    <span>8.73 / 10 CGPA</span>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span>CodeAlpha Full-Stack Intern</span>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <span>Smart India Hackathon</span>
                  </div>
                </motion.div>
              )}

              {/* SCENE 3: Widescreen Project Showreel Montage */}
              {activeChapter.id === "projects" && (
                <motion.div
                  key="scene-projects"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto w-full max-w-4xl"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-700/70 bg-zinc-950 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeShowcaseProject.id}
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0"
                      >
                        <img
                          src={activeShowcaseProject.image}
                          alt={activeShowcaseProject.imageAlt}
                          referrerPolicy="no-referrer"
                          className="ken-burns-slow h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

                        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 sm:p-8">
                          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
                            <span>{activeShowcaseProject.indexNumber} / 03</span>
                            <span aria-hidden="true">·</span>
                            <span>{activeShowcaseProject.category}</span>
                          </div>
                          <h3 className="font-display text-2xl font-bold text-white sm:text-4xl">
                            {activeShowcaseProject.title}
                          </h3>
                          <p className="max-w-xl text-xs text-zinc-300 sm:text-sm">
                            {activeShowcaseProject.subtitle}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {/* SCENE 4: Finale Lockup */}
              {activeChapter.id === "finale" && (
                <motion.div
                  key="scene-finale"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.08 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="text-center"
                >
                  <p className="font-mono text-xs tracking-wider text-cyan-400">
                    Portfolio Experience
                  </p>
                  <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
                    {PROFILE.name}
                  </h2>
                  <p className="mt-3 text-sm text-zinc-400">{PROFILE.location}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Anamorphic Cinema Letterbox Bar with Real Video Controls */}
          <motion.footer
            initial={{ y: 0 }}
            animate={{ y: exiting ? "100%" : 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 flex h-20 sm:h-24 shrink-0 flex-col justify-center gap-2.5 border-t border-zinc-800/70 bg-black/95 px-6 sm:px-10"
          >
            {/* Interactive Chapter Scrubber */}
            <div className="mx-auto grid w-full max-w-4xl grid-cols-4 gap-1.5">
              {CHAPTERS.map((chap) => {
                const segSpan = chap.endMs - chap.startMs;
                const segFill = Math.max(
                  0,
                  Math.min(100, ((elapsedMs - chap.startMs) / segSpan) * 100)
                );
                return (
                  <button
                    key={chap.id}
                    type="button"
                    aria-label={`Jump to ${chap.label}`}
                    onClick={() => setElapsedMs(chap.startMs)}
                    className="group relative flex h-4 items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
                  >
                    <span className="h-1 w-full overflow-hidden rounded-full bg-zinc-800 transition-all group-hover:h-1.5">
                      <span
                        style={{ width: `${segFill}%` }}
                        className="block h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Playback Controls Row */}
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play introduction" : "Pause introduction"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {paused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? "Mute ambient audio" : "Enable ambient audio"}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      <span className="hidden sm:inline">Sound On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      <span className="hidden sm:inline">Sound Off</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs text-zinc-400 tabular-nums">
                <span>
                  {formatClock(elapsedMs)} / {formatClock(TOTAL_DURATION_MS)}
                </span>
                <span className="hidden sm:inline text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span className="hidden sm:inline text-zinc-500">
                  {Math.round(progressPct)}%
                </span>
              </div>
            </div>
          </motion.footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
