import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CornerDownLeft, Terminal as TerminalIcon } from "lucide-react";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  HACKATHONS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from "../data/portfolio";
import { Tilt3DCard } from "./Tilt3DCard";

interface DeveloperTerminalProps {
  onOpenResume: () => void;
}

interface TerminalEntry {
  id: number;
  command?: string;
  lines: { text: string; tone?: "cyan" | "blue" | "muted" | "default"; href?: string }[];
}

const COMMANDS = [
  "help",
  "about",
  "projects",
  "skills",
  "experience",
  "achievements",
  "contact",
  "resume",
  "clear",
] as const;

const QUICK_COMMANDS = ["about", "projects", "skills", "experience", "contact", "clear"];

export function DeveloperTerminal({ onOpenResume }: DeveloperTerminalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      command: "about",
      lines: [
        { text: `${PROFILE.fullName} — ${PROFILE.headline}`, tone: "cyan" },
        { text: PROFILE.bio },
        {
          text: `Type 'help' or click any command above to inspect projects, skills, credentials, or contact details.`,
          tone: "muted",
        },
      ],
    },
  ]);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev]);
    setHistoryIdx(-1);
    setInput("");

    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    let lines: TerminalEntry["lines"] = [];

    switch (cmd) {
      case "help":
        lines = [
          { text: "Available commands:", tone: "cyan" },
          { text: "  about         Profile summary, university & focus", tone: "default" },
          { text: "  projects      BrewNet Cafe, TradeAI v2 & Bharat Explorer", tone: "default" },
          { text: "  skills        Programming languages, AI & core strengths", tone: "default" },
          { text: "  experience    CodeAlpha internship, education & SIH", tone: "default" },
          { text: "  achievements  Verified CGPA, distinctions & certifications", tone: "default" },
          { text: "  contact       Email, phone, GitHub & LinkedIn links", tone: "default" },
          { text: "  resume        Open interactive CV preview", tone: "default" },
          { text: "  clear         Clear terminal output", tone: "muted" },
        ];
        break;

      case "about":
        lines = [
          { text: `${PROFILE.fullName} · ${PROFILE.location}`, tone: "cyan" },
          { text: PROFILE.headline, tone: "blue" },
          { text: PROFILE.extendedBio },
        ];
        break;

      case "projects":
        lines = [
          { text: "Featured Builds (03):", tone: "cyan" },
          ...PROJECTS.flatMap((p) => [
            { text: `${p.indexNumber}. ${p.title} — ${p.subtitle}`, tone: "blue" as const },
            { text: `   ${p.summary}` },
            ...(p.disclaimer
              ? [{ text: `   Note: ${p.disclaimer}`, tone: "muted" as const }]
              : []),
            {
              text: `   Live Demo: ${p.liveLabel ?? p.liveUrl}`,
              tone: "cyan" as const,
              href: p.liveUrl,
            },
            ...(p.repoUrl
              ? [{ text: `   GitHub: ${p.repoUrl}`, tone: "muted" as const, href: p.repoUrl }]
              : []),
          ]),
        ];
        break;

      case "skills":
        lines = [
          { text: "Technical Skills & Strengths:", tone: "cyan" },
          ...SKILL_GROUPS.map((g) => ({
            text: `  ${g.title}: ${g.items.join(" · ")}`,
            tone: "default" as const,
          })),
        ];
        break;

      case "experience":
        lines = [
          { text: "Experience & Education:", tone: "cyan" },
          ...EXPERIENCE.map((e) => ({
            text: `  ${e.role} @ ${e.organization} (${e.period}) — ${e.description}`,
            tone: "blue" as const,
          })),
          ...EDUCATION.map((ed) => ({
            text: `  ${ed.institution} · ${ed.degree} (${ed.score})`,
            tone: "default" as const,
          })),
          ...HACKATHONS.map((h) => ({
            text: `  Hackathon: ${h.name} — ${h.description}`,
            tone: "muted" as const,
          })),
        ];
        break;

      case "achievements":
        lines = [
          { text: "Verified Academic & Industry Credentials:", tone: "cyan" },
          { text: "  B.E. CSE CGPA: 8.73 / 10 (Sem 1: 9.05 SGPA · Sem 2: 8.36 SGPA)", tone: "blue" },
          { text: "  PUC (PCMB): 92.5% · SSLC (KSEEB): 92.8%", tone: "default" },
          ...CERTIFICATIONS.map((c) => ({
            text: `  Cert: ${c.title} — ${c.issuer}${c.date ? ` (${c.date})` : ""}`,
            tone: "default" as const,
          })),
        ];
        break;

      case "contact":
        lines = [
          { text: "Direct Contact Channels:", tone: "cyan" },
          { text: `  Email:    ${PROFILE.email}`, tone: "blue", href: `mailto:${PROFILE.email}` },
          { text: `  Phone:    ${PROFILE.phone}`, tone: "default", href: `tel:${PROFILE.phone}` },
          { text: `  GitHub:   ${PROFILE.githubDisplay}`, tone: "cyan", href: PROFILE.githubUrl },
          { text: `  LinkedIn: ${PROFILE.linkedinDisplay}`, tone: "cyan", href: PROFILE.linkedinUrl },
          { text: `  Location: ${PROFILE.location}`, tone: "muted" },
        ];
        break;

      case "resume":
        lines = [{ text: "Opening Curriculum Vitae modal...", tone: "cyan" }];
        window.setTimeout(() => onOpenResume(), 120);
        break;

      default:
        lines = [
          {
            text: `Command not found: '${cmd}'. Type 'help' to see available commands.`,
            tone: "muted",
          },
        ];
    }

    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command: cmd, lines }]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      if (history[next]) {
        setHistoryIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = historyIdx - 1;
      if (next < 0) {
        setHistoryIdx(-1);
        setInput("");
      } else if (history[next]) {
        setHistoryIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const typed = input.trim().toLowerCase();
      if (!typed) return;
      const match = COMMANDS.find((c) => c.startsWith(typed));
      if (match) setInput(match);
    }
  };

  return (
    <section
      id="terminal"
      className="mx-auto max-w-[1320px] border-t border-zinc-800/80 px-6 py-20 md:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Editorial Prompt */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-4"
        >
          <p className="font-mono text-xs tracking-wider text-cyan-400">
            Interactive Console
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl [text-wrap:balance]">
            Explore via Developer Terminal
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Query my portfolio directly using standard commands, keyboard history arrows, or the quick-run controls.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  runCommand(cmd);
                  inputRef.current?.focus();
                }}
                className="inline-flex h-9 items-center rounded-lg border border-zinc-800 bg-zinc-900/75 px-3 font-mono text-xs text-zinc-300 hover:border-cyan-400/50 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                {cmd}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Right Terminal Window */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-8"
        >
          <Tilt3DCard maxTilt={2.5}>
            <div
              onClick={() => inputRef.current?.focus()}
              className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#080a12] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            >
              {/* Static Clean Terminal Titlebar */}
              <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-5 py-3.5">
                <div className="flex items-center gap-2.5 text-xs text-zinc-400">
                  <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span className="font-mono text-zinc-300">
                    preetham-mk ~ portfolio
                  </span>
                </div>
                <span className="font-mono text-xs text-zinc-500">
                  Tab to autocomplete
                </span>
              </div>

              {/* Scrollable CLI Output */}
              <div
                ref={scrollBoxRef}
                className="h-[320px] space-y-4 overflow-y-auto p-5 font-mono text-xs leading-relaxed sm:p-6 sm:text-[13px]"
              >
                {entries.length === 0 && (
                  <p className="text-zinc-500">
                    Terminal cleared. Type &apos;help&apos; or select a command.
                  </p>
                )}

                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-1.5">
                    {entry.command && (
                      <div className="flex items-center gap-2 text-zinc-200">
                        <span className="text-cyan-400 select-none">$</span>
                        <span>{entry.command}</span>
                      </div>
                    )}
                    <div className="space-y-1 pl-4">
                      {entry.lines.map((line, i) => {
                        const colorClass =
                          line.tone === "cyan"
                            ? "text-cyan-300"
                            : line.tone === "blue"
                            ? "text-blue-300"
                            : line.tone === "muted"
                            ? "text-zinc-500"
                            : "text-zinc-300";

                        if (line.href) {
                          return (
                            <a
                              key={`${entry.id}-${i}`}
                              href={line.href}
                              target={line.href.startsWith("http") ? "_blank" : undefined}
                              rel={line.href.startsWith("http") ? "noreferrer" : undefined}
                              onClick={(e) => e.stopPropagation()}
                              className={`block underline decoration-zinc-700 underline-offset-4 hover:text-cyan-200 hover:decoration-cyan-400 ${colorClass}`}
                            >
                              {line.text}
                            </a>
                          );
                        }

                        return (
                          <p
                            key={`${entry.id}-${i}`}
                            className={`whitespace-pre-wrap break-words ${colorClass}`}
                          >
                            {line.text}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Input Prompt */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runCommand(input);
                }}
                className="flex items-center gap-2 border-t border-zinc-800/80 bg-zinc-950/75 px-5 py-3.5"
              >
                <span className="font-mono text-xs text-cyan-400 select-none">
                  $
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command (about, projects, skills, contact)..."
                  aria-label="Portfolio terminal command input"
                  className="min-w-0 flex-1 bg-transparent font-mono text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none sm:text-[13px]"
                />
                <button
                  type="submit"
                  aria-label="Execute command"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 font-mono text-xs text-zinc-300 hover:border-cyan-400/50 hover:text-white transition-colors cursor-pointer"
                >
                  <span>Run</span>
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
                </button>
              </form>
            </div>
          </Tilt3DCard>
        </motion.div>
      </div>
    </section>
  );
}
