import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Code2, Cpu, GraduationCap, MapPin } from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { Tilt3DCard } from "./Tilt3DCard";

export function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const headingShiftX = useTransform(scrollYProgress, [0, 0.5, 1], [-12, 0, 10]);

  const highlights = [
    {
      icon: GraduationCap,
      title: "Education",
      text: "B.E. CSE · PESITM, Shivamogga (8.73/10 CGPA)",
    },
    {
      icon: Cpu,
      title: "Current Internship",
      text: "Full Stack Web Development Intern at CodeAlpha",
    },
    {
      icon: Code2,
      title: "Core Stack",
      text: "C, Python, Java & Artificial Intelligence Fundamentals",
    },
    {
      icon: MapPin,
      title: "Location",
      text: PROFILE.location,
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative"
    >
      <div className="mx-auto max-w-[1320px] px-6 py-20 md:py-28">
      <div className="mb-14 flex flex-col gap-4 border-b border-zinc-800/80 pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider text-cyan-400">
            01. About
          </p>
          <motion.h2
            style={{ x: shouldReduceMotion ? 0 : headingShiftX }}
            className="mt-3 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05] [text-wrap:balance]"
          >
            Engineering Clarity Into Complex Systems
          </motion.h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-zinc-400">
          Combining computer science fundamentals with practical full-stack web engineering and AI-enabled solutions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
        {/* Editorial Portrait Frame with Parallax & 3D Tilt */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: shouldReduceMotion ? 0 : portraitParallaxY }}
          className="lg:col-span-5"
        >
          <Tilt3DCard maxTilt={5} className="h-full">
            <div className="relative h-full min-h-[420px] overflow-hidden rounded-2xl border border-cyan-400/45 bg-zinc-900 shadow-[0_0_40px_rgba(34,211,238,0.14)] ring-1 ring-blue-500/25">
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
                style={{ transformOrigin: "47% 45%" }}
                className="h-full w-full scale-[1.35] object-cover object-[47%_48%] contrast-[1.04]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/45 to-transparent p-7">
                <p className="font-display text-lg font-semibold text-zinc-50">
                  {PROFILE.name}
                </p>
                <p className="mt-1 text-xs text-zinc-300">
                  {PROFILE.role} · {PROFILE.location}
                </p>
              </div>
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* Narrative Monograph & Clean Unboxed Grid */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between lg:col-span-7"
        >
          <div className="space-y-6">
            <p className="font-display text-2xl font-medium leading-snug tracking-tight text-zinc-100 sm:text-[1.75rem] [text-wrap:balance]">
              {PROFILE.extendedBio}
            </p>
            <p className="text-base leading-relaxed text-zinc-400">
              Whether building a QR-based cafe ordering platform, designing an educational quantitative research lab, or exploring AI-powered travel planning, I bring an AI evaluation mindset, structured reasoning, and careful attention to detail.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-7 border-t border-zinc-800/80 pt-9 sm:grid-cols-2">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    duration: 0.35,
                    delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex items-start gap-3.5"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-cyan-400 transition-colors group-hover:border-cyan-400/40 group-hover:text-cyan-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">{item.text}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
      </div>
    </section>
  );
}
