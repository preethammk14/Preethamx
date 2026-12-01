import { useEffect, useState } from "react";
import { FileText, Menu, X } from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { Magnetic } from "./Magnetic";

interface NavbarProps {
  onOpenResume: () => void;
}

const NAV_LINKS = [
  { label: "About", href: "#about", id: "about" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export function Navbar({ onOpenResume }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.3, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 no-print ${
        scrolled
          ? "border-b border-cyan-500/20 bg-[#050814]/92 backdrop-blur-xl shadow-[0_12px_36px_rgba(2,6,23,0.7)]"
          : "border-b border-zinc-800/75 bg-[#06070c]/85 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element brand logo + wordmark */}
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-zinc-50 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 rounded-sm"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-indigo-600/25 font-mono text-xs font-semibold text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.18)] transition-all duration-200 group-hover:border-cyan-400/70 group-hover:shadow-[0_0_22px_rgba(34,211,238,0.34)]"
          >
            PM
          </span>
          <span>{PROFILE.name}</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links with active highlight */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-cyan-400 after:to-blue-500 after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 rounded-sm ${
                  isActive
                    ? "text-zinc-50 after:w-full"
                    : "text-zinc-400 hover:text-zinc-100 after:w-0 hover:after:w-full"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Highlighted Primary Resume CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <Magnetic strength={0.2}>
            <button
              type="button"
              onClick={onOpenResume}
              className="group relative hidden md:inline-flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 p-[1px] text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.38)] hover:shadow-[0_0_28px_rgba(34,211,238,0.52)] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#071024]/80 px-4 py-2 transition-colors group-hover:bg-transparent">
                <FileText className="h-3.5 w-3.5 text-cyan-300 group-hover:text-white transition-colors" aria-hidden="true" />
                <span>Resume</span>
              </span>
            </button>
          </Magnetic>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-200 hover:border-cyan-400/50 hover:text-white transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-800/80 bg-[#050814]/98 px-6 py-4 backdrop-blur-xl">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex h-11 items-center rounded-lg px-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600/15 text-cyan-300"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenResume();
              }}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] hover:brightness-110 transition-all cursor-pointer"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>View Resume</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
