import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Award, Briefcase, GraduationCap, Trophy } from "lucide-react";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  HACKATHONS,
} from "../data/portfolio";
import { Tilt3DCard } from "./Tilt3DCard";

interface JourneyStep {
  period: string;
  category: string;
  title: string;
  detail: string;
  meta: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    period: "Present",
    category: "Internship",
    title: "Full Stack Web Development Intern — CodeAlpha",
    detail:
      "Building practical full-stack web applications and strengthening end-to-end engineering workflows.",
    meta: "CodeAlpha",
  },
  {
    period: "2026",
    category: "National Hackathon",
    title: "Smart India Hackathon (SIH)",
    detail:
      "Participated in the national-level hackathon solving real-world engineering challenges.",
    meta: "SIH Participant",
  },
  {
    period: "2026",
    category: "Certifications",
    title: "EY & Microsoft, AWS, BE10x & NASSCOM Credentials",
    detail:
      "AI Skills Passport, No-code ML & Generative AI on AWS (Aug 20, 2026), BE10xGPT Workshop, and FutureSkills Prime.",
    meta: "04 Verified Credentials",
  },
  {
    period: "2025–2029",
    category: "Undergraduate",
    title: "B.E. Computer Science Engineering — PESITM, Shivamogga",
    detail: "Semester 1: 9.05 SGPA · Semester 2: 8.36 SGPA.",
    meta: "CGPA: 8.73 / 10",
  },
  {
    period: "Pre-University",
    category: "PCMB",
    title: "Gangotri Independent College",
    detail: "Completed Pre-University Course in Physics, Chemistry, Mathematics & Biology.",
    meta: "92.5%",
  },
  {
    period: "Secondary",
    category: "SSLC (KSEEB)",
    title: "Manasa Vidyalaya",
    detail: "Completed Matriculation with distinction.",
    meta: "92.8%",
  },
];

export function Experience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const titleX = useTransform(scrollYProgress, [0, 0.5, 1], [-12, 0, 10]);

  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 60%"],
  });

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative z-10 border-t border-zinc-800/80"
    >
      <div className="mx-auto max-w-[1320px] px-6 py-20 md:py-28">
        {/* Editorial Dark Header */}
        <div className="mb-14 flex flex-col gap-4 border-b border-zinc-800/80 pb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-medium tracking-wider text-cyan-400">
              02. Background &amp; Journey
            </p>
            <motion.h2
              style={{ x: shouldReduceMotion ? 0 : titleX }}
              className="mt-3 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05] [text-wrap:balance]"
            >
              Experience, Journey &amp; Credentials
            </motion.h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Hands-on Full Stack Web Development internship at CodeAlpha, strong academic performance, Smart India Hackathon participation, and verified AI credentials.
          </p>
        </div>

        {/* Highlighted Internship Glassmorphic Band */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-70px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12"
        >
          <Tilt3DCard maxTilt={3}>
            <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#0b1224]/85 via-[#090e1c]/90 to-[#060912]/95 p-7 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-10">
              {EXPERIENCE.map((exp) => (
                <div
                  key={`${exp.organization}-${exp.role}`}
                  className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-cyan-400">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      <span>Current Internship</span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                      {exp.role}
                    </h3>
                    <div className="mt-2 flex items-center gap-2 text-sm text-zinc-300">
                      <span className="font-semibold text-zinc-100">{exp.organization}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-cyan-400">{exp.period}</span>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800/80 pt-6 lg:col-span-7 lg:border-t-0 lg:border-l lg:border-zinc-800/80 lg:pt-0 lg:pl-10">
                    <p className="text-base leading-relaxed text-zinc-300 sm:text-lg">
                      {exp.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Tilt3DCard>
        </motion.div>

        {/* Scroll-Linked Animated Journey Timeline */}
        <div
          ref={timelineRef}
          className="mb-12 rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90 p-7 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-10"
        >
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <h3 className="font-display text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
              Education &amp; Achievement Timeline
            </h3>
            <span className="font-mono text-xs text-zinc-400">
              Manasa Vidyalaya → CodeAlpha
            </span>
          </div>

          <div className="relative pl-7 sm:pl-9">
            {/* Hairline Track */}
            <div
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-2.5 w-px bg-zinc-800 sm:left-3"
            />
            {/* Animated Scroll-Linked Gradient Spine */}
            <motion.div
              aria-hidden="true"
              style={{
                scaleY: shouldReduceMotion ? 1 : timelineProgress,
              }}
              className="absolute top-2 bottom-2 left-2.5 w-[2px] origin-top bg-gradient-to-b from-cyan-400 via-blue-500 to-violet-500 sm:left-3"
            />

            <div className="space-y-7">
              {JOURNEY_STEPS.map((step, idx) => (
                <motion.div
                  key={`${step.title}-${idx}`}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.4,
                    delay: shouldReduceMotion ? 0 : idx * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group relative border-b border-zinc-800/75 pb-6 last:border-b-0 last:pb-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 -left-[22px] h-2.5 w-2.5 rounded-full border-2 border-cyan-400 bg-[#070a14] transition-colors group-hover:bg-cyan-400 sm:-left-[28px]"
                  />

                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 text-xs text-zinc-400">
                      <span className="font-mono font-medium text-cyan-400">
                        {step.period}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{step.category}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-blue-300 tabular-nums">
                      {step.meta}
                    </span>
                  </div>

                  <h4 className="mt-1.5 font-display text-base font-semibold text-zinc-100 sm:text-lg">
                    {step.title}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    {step.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Two-Column Dark Glassmorphic Ledger: Education & Certifications + SIH */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-70px" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <Tilt3DCard maxTilt={3} className="h-full">
              <div className="h-full rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90 p-7 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
                <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-blue-400">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Academic Record</span>
                </div>

                <div className="mt-6 divide-y divide-zinc-800/80">
                  {EDUCATION.map((edu, idx) => (
                    <div
                      key={edu.institution}
                      className="py-5 first:pt-0 last:pb-0 transition-transform duration-200 hover:translate-x-1"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs text-zinc-500 tabular-nums">
                            0{idx + 1}
                          </span>
                          <h3 className="font-display text-lg font-semibold text-zinc-100">
                            {edu.institution}
                          </h3>
                        </div>
                        <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                          {edu.score}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 pl-7 text-xs text-zinc-400">
                        <span>{edu.degree}</span>
                        <span className="font-mono text-zinc-500">{edu.period}</span>
                      </div>
                      {edu.details && (
                        <p className="mt-1.5 pl-7 font-mono text-xs text-zinc-400 tabular-nums">
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1"
            >
              <Tilt3DCard maxTilt={3} className="h-full">
                <div className="h-full rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90 p-7 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
                  <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-cyan-400">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>Certifications</span>
                  </div>

                  <ul className="mt-6 divide-y divide-zinc-800/80">
                    {CERTIFICATIONS.map((cert) => (
                      <li
                        key={cert.title}
                        className="py-3.5 first:pt-0 last:pb-0 transition-transform duration-200 hover:translate-x-1"
                      >
                        <p className="text-sm font-semibold text-zinc-100">
                          {cert.title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          {cert.issuer}
                          {cert.date ? ` · ${cert.date}` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt3DCard>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-70px" }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            >
              <Tilt3DCard maxTilt={4}>
                <div className="rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-blue-950/55 via-[#0b1122]/80 to-cyan-950/35 p-7 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8">
                  <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-cyan-400">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                    <span>Hackathon</span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {HACKATHONS.map((item) => (
                      <div key={item.name}>
                        <h3 className="font-display text-lg font-semibold text-zinc-50">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-300">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
