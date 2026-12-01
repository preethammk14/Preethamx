import { useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  MapPin,
  Phone,
  Play,
} from "lucide-react";
import { PROFILE, PROJECTS } from "../data/portfolio";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Magnetic } from "./Magnetic";

interface FooterProps {
  onOpenResume?: () => void;
  onReplayIntro?: () => void;
}

const EXPLORE_LINKS = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Achievements", href: "#achievements" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Terminal", href: "#terminal" },
  { label: "Contact", href: "#contact" },
];

export function Footer({ onOpenResume, onReplayIntro }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer className="relative mt-8 border-t border-cyan-500/20 bg-gradient-to-b from-[#070b18]/95 via-[#050812]/98 to-[#04060c] backdrop-blur-xl no-print">
      {/* Subtle 3D horizon edge glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1/4 top-0 h-28 rounded-full bg-gradient-to-b from-cyan-500/12 via-blue-600/10 to-transparent blur-2xl"
      />

      <div className="relative mx-auto max-w-[1320px] px-6 pt-16 pb-10">
        {/* 4-Column Structured Editorial Grid */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Identity Lockup */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-cyan-400/45 ring-1 ring-inset ring-white/15 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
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
              <div>
                <a
                  href="#top"
                  className="font-display text-lg font-bold tracking-tight text-zinc-50 hover:text-cyan-300 transition-colors"
                >
                  {PROFILE.name}
                </a>
                <p className="text-xs text-zinc-400">
                  {PROFILE.role} · {PROFILE.location}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-300">
              {PROFILE.tagline} Full Stack Web Development Intern at CodeAlpha and B.E. CSE
              student at PES Institute of Technology &amp; Management, Shivamogga.
            </p>

            {/* Primary Utility Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {onOpenResume && (
                <Magnetic strength={0.18}>
                  <button
                    type="button"
                    onClick={onOpenResume}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-4 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:brightness-110 hover:shadow-[0_0_26px_rgba(34,211,238,0.5)] transition-all whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume</span>
                  </button>
                </Magnetic>
              )}

              {onReplayIntro && (
                <Magnetic strength={0.18}>
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-4 text-xs font-medium text-zinc-200 hover:border-cyan-400/50 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    <span>Watch Intro</span>
                  </button>
                </Magnetic>
              )}
            </div>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-2.5">
              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Preetham MK on GitHub"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#0b1122]/85 text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-cyan-400/60 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.28)] hover:-translate-y-0.5 transition-all"
                >
                  <GithubIcon className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Preetham MK on LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#0b1122]/85 text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-blue-400/60 hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.28)] hover:-translate-y-0.5 transition-all"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a
                  href={`mailto:${PROFILE.email}`}
                  aria-label="Email Preetham MK"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#0b1122]/85 text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-cyan-400/60 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.25)] hover:-translate-y-0.5 transition-all"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>
              <Magnetic strength={0.2}>
                <a
                  href={`tel:${PROFILE.phone}`}
                  aria-label={`Call ${PROFILE.phone}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#0b1122]/85 text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-blue-400/60 hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.25)] hover:-translate-y-0.5 transition-all"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-zinc-300">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center text-sm text-zinc-400 hover:text-cyan-300 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Featured Builds Column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-semibold tracking-wider text-zinc-300">
              Featured Projects
            </h3>
            <ul className="mt-4 space-y-3">
              {PROJECTS.map((project) => (
                <li key={project.id}>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2.5 hover:border-cyan-400/40 hover:bg-zinc-900/75 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">
                        {project.indexNumber}. {project.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {project.category} · {project.year}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-400"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Reach Column */}
          <div className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xs font-semibold tracking-wider text-zinc-300">
                Direct Contact
              </h3>
              <div className="mt-4 space-y-3 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/50 px-3 py-2 text-left hover:border-blue-500/45 hover:text-zinc-100 transition-colors cursor-pointer"
                  title="Copy email address"
                >
                  <span className="truncate font-mono text-[11px]">{PROFILE.email}</span>
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
                  ) : (
                    <Copy
                      className="h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:text-cyan-400"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <a
                  href={`tel:${PROFILE.phone}`}
                  className="flex items-center gap-2 font-mono text-xs text-zinc-400 hover:text-zinc-100 transition-colors tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                  <span>{PROFILE.phone}</span>
                </a>

                <p className="flex items-start gap-2 text-xs text-zinc-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  <span>{PROFILE.location}</span>
                </p>
              </div>
            </div>

            <div className="mt-6 lg:mt-0">
              <Magnetic strength={0.2}>
                <a
                  href="#top"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/75 px-4 text-xs font-medium text-zinc-200 hover:border-cyan-400/50 hover:text-white transition-all whitespace-nowrap"
                >
                  <span>Back to Top</span>
                  <ArrowUp className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                </a>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Hairline Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p className="tabular-nums">
            © {currentYear} {PROFILE.name}. All rights reserved.
          </p>
          <p className="text-zinc-500">
            Shivamogga, Karnataka · B.E. CSE (2025–2029)
          </p>
        </div>
      </div>
    </footer>
  );
}
