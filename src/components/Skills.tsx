import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Layers,
  Sparkles,
  Terminal,
} from "lucide-react";
import { SKILL_GROUPS } from "../data/portfolio";
import { Magnetic } from "./Magnetic";
import { Tilt3DCard } from "./Tilt3DCard";

const INTERACTIVE_TECH_NODES = [
  { Icon: Terminal, label: "C / Python / Java", targetGroup: "Programming", delay: "0s" },
  { Icon: BrainCircuit, label: "AI Fundamentals", targetGroup: "AI & Data", delay: "-1.1s" },
  { Icon: Code2, label: "Full-Stack Web", targetGroup: "Programming", delay: "-2.2s" },
  { Icon: Database, label: "Data Acquisition", targetGroup: "AI & Data", delay: "-0.7s" },
  { Icon: Layers, label: "Problem Solving", targetGroup: "Professional", delay: "-3.0s" },
  { Icon: Cpu, label: "AI Evaluation", targetGroup: "Strengths", delay: "-1.8s" },
];

const GROUP_ICONS = [Terminal, BrainCircuit, Layers, Sparkles];

export function Skills() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [focusedGroup, setFocusedGroup] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const headingX = useTransform(scrollYProgress, [0, 0.5, 1], [-12, 0, 10]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="border-t border-zinc-800/80"
    >
      <div className="mx-auto max-w-[1320px] px-6 py-20 md:py-28">
      <div className="mb-12 flex flex-col gap-4 border-b border-zinc-800/80 pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider text-cyan-400">
            04. Capabilities &amp; Mindset
          </p>
          <motion.h2
            style={{ x: shouldReduceMotion ? 0 : headingX }}
            className="mt-3 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl [text-wrap:balance]"
          >
            Skills, AI Foundations &amp; Core Strengths
          </motion.h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-zinc-400">
          Select a discipline below to spotlight corresponding programming languages, AI concepts, and engineering strengths.
        </p>
      </div>

      {/* Interactive Floating Technology Selector Bar */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-70px" }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-10 flex flex-wrap items-center gap-3"
      >
        <button
          type="button"
          onClick={() => setFocusedGroup(null)}
          className={`h-10 rounded-xl border px-3.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
            focusedGroup === null
              ? "border-cyan-400/50 bg-blue-600/20 text-zinc-50"
              : "border-zinc-800 bg-zinc-900/55 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
          }`}
        >
          All Disciplines
        </button>

        {INTERACTIVE_TECH_NODES.map(({ Icon, label, targetGroup, delay }) => {
          const isSelected = focusedGroup === targetGroup;
          return (
            <Magnetic key={label} strength={0.18}>
              <button
                type="button"
                onClick={() =>
                  setFocusedGroup((prev) =>
                    prev === targetGroup ? null : targetGroup
                  )
                }
                style={{ animationDelay: delay }}
                className={`float-icon flex h-10 items-center gap-2.5 rounded-xl border px-3.5 text-xs font-medium transition-all duration-200 hover:-translate-y-1 whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "border-cyan-400/65 bg-cyan-500/15 text-cyan-200 shadow-[0_12px_28px_rgba(34,211,238,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-300 shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-blue-400/50 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                <span>{label}</span>
              </button>
            </Magnetic>
          );
        })}
      </motion.div>

      {/* 4-Column Architectural Skill Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {SKILL_GROUPS.map((group, idx) => {
          const GroupIcon = GROUP_ICONS[idx % GROUP_ICONS.length];
          const isHighlighted = focusedGroup === group.title;
          const isDimmed = focusedGroup !== null && !isHighlighted;

          return (
            <motion.div
              key={group.title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`h-full transition-opacity duration-300 ${
                isDimmed ? "opacity-45" : "opacity-100"
              }`}
            >
              <Tilt3DCard maxTilt={5} className="h-full">
                <div
                  className={`flex h-full flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-colors duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ${
                    isHighlighted
                      ? "border-cyan-400/55 bg-gradient-to-b from-[#0f1b33]/90 to-[#080e1c]/95 shadow-[0_0_32px_rgba(34,211,238,0.14)]"
                      : "border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan-400 tabular-nums">
                        0{idx + 1}
                      </span>
                      <GroupIcon className="h-4 w-4 text-blue-400" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-zinc-100">
                      {group.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {group.description}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-4 border-t border-zinc-800/80 pt-5">
                    {group.items.map((item, itemIdx) => (
                      <li key={item}>
                        <div className="text-sm font-medium text-zinc-200">
                          {item}
                        </div>
                        <div className="relative mt-2 h-[2px] w-full overflow-hidden rounded-full bg-zinc-800/90">
                          <div
                            style={{
                              animationDelay: `${(idx * 0.45 + itemIdx * 0.35).toFixed(2)}s`,
                            }}
                            className="skill-sweep-bar h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-cyan-400/80 to-blue-500/80"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </Tilt3DCard>
            </motion.div>
          );
        })}
      </div>
      </div>
    </section>
  );
}
