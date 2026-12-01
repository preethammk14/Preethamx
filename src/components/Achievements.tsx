import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Award, Briefcase, FolderGit2, GraduationCap, Trophy } from "lucide-react";
import { Tilt3DCard } from "./Tilt3DCard";

interface AnimatedNumberProps {
  target: number;
  decimals?: number;
  suffix?: string;
  padZero?: boolean;
}

function AnimatedNumber({
  target,
  decimals = 0,
  suffix = "",
  padZero = false,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setValue(target);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const duration = 950;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [inView, target, shouldReduceMotion]);

  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : padZero && Math.round(value) < 10
      ? `0${Math.round(value)}`
      : `${Math.round(value)}`;

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

const VERIFIED_METRICS = [
  {
    icon: GraduationCap,
    label: "B.E. CSE CGPA",
    target: 8.73,
    decimals: 2,
    suffix: " / 10",
    detail: "PESITM Shivamogga · Sem 1: 9.05 SGPA · Sem 2: 8.36 SGPA",
  },
  {
    icon: Trophy,
    label: "Pre-University & SSLC",
    target: 92.8,
    decimals: 1,
    suffix: "%",
    detail: "92.8% SSLC (KSEEB) · 92.5% Pre-University (PCMB)",
  },
  {
    icon: Award,
    label: "Verified Certifications",
    target: 4,
    decimals: 0,
    padZero: true,
    detail: "EY & Microsoft · AWS Training · BE10x · NASSCOM",
  },
  {
    icon: FolderGit2,
    label: "Featured Applications",
    target: 3,
    decimals: 0,
    padZero: true,
    detail: "BrewNet Cafe · TradeAI v2 · Bharat Explorer",
  },
];

export function Achievements() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="achievements"
      className="mx-auto max-w-[1320px] border-t border-zinc-800/80 px-6 py-20 md:py-24"
    >
      <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider text-cyan-400">
            Verified Milestones
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl [text-wrap:balance]">
            Academic Standing &amp; Achievements
          </h2>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-zinc-400">
          <Briefcase className="h-4 w-4 text-blue-400" aria-hidden="true" />
          <span>Full Stack Web Development Intern at CodeAlpha · Smart India Hackathon (SIH)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {VERIFIED_METRICS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full"
            >
              <Tilt3DCard maxTilt={5} className="h-full">
                <div className="flex h-full flex-col justify-between rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90 p-6 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-300">
                      {item.label}
                    </span>
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="my-5 font-mono text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
                    <AnimatedNumber
                      target={item.target}
                      decimals={item.decimals}
                      suffix={item.suffix}
                      padZero={item.padZero}
                    />
                  </div>

                  <p className="border-t border-zinc-800/80 pt-3.5 text-xs leading-relaxed text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              </Tilt3DCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
