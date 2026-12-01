import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  AlertTriangle,
  ArrowUpRight,
  Coffee,
  Compass,
  ExternalLink,
  TrendingUp,
  X,
} from "lucide-react";
import {
  PROJECTS,
  type PortfolioProject,
  type ProjectCategory,
  type ProjectIconKey,
} from "../data/portfolio";
import { GithubIcon } from "./Icons";
import { Magnetic } from "./Magnetic";
import { Tilt3DCard } from "./Tilt3DCard";

const CATEGORIES: ProjectCategory[] = ["All", "Full-Stack", "AI & ML"];

const PROJECT_ACCENTS: Record<
  string,
  { border: string; glow: string; tag: string }
> = {
  "brewnet-cafe": {
    border: "hover:border-cyan-400/45",
    glow: "from-cyan-500/12 via-blue-600/8 to-transparent",
    tag: "text-cyan-400",
  },
  "tradeai-v2": {
    border: "hover:border-blue-400/45",
    glow: "from-blue-500/12 via-indigo-600/8 to-transparent",
    tag: "text-blue-400",
  },
  "bharat-explorer": {
    border: "hover:border-indigo-400/45",
    glow: "from-indigo-500/12 via-cyan-500/8 to-transparent",
    tag: "text-indigo-300",
  },
};

function ProjectIcon({
  iconKey,
  className = "h-5 w-5",
}: {
  iconKey: ProjectIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case "coffee":
      return <Coffee className={className} aria-hidden="true" />;
    case "trending":
      return <TrendingUp className={className} aria-hidden="true" />;
    case "compass":
      return <Compass className={className} aria-hidden="true" />;
  }
}

function ProjectVisualFallback({ project }: { project: PortfolioProject }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-950 to-blue-950/35 p-6">
      <div className="relative flex items-center justify-between">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-blue-400">
          <ProjectIcon iconKey={project.icon} className="h-5 w-5" />
        </div>
        <span className="font-mono text-xs text-zinc-500 tabular-nums">
          {project.indexNumber}
        </span>
      </div>
      <div className="relative mt-6">
        <p className="font-mono text-xs text-zinc-400">{project.subtitle}</p>
      </div>
    </div>
  );
}

interface HorizontalShowcaseProps {
  projects: PortfolioProject[];
  selectedCategory: ProjectCategory;
  onSelectCategory: (cat: ProjectCategory) => void;
  onOpenProject: (project: PortfolioProject) => void;
  failedImages: Record<string, boolean>;
  onImageError: (id: string) => void;
}

function HorizontalProjectTrack({
  projects,
  selectedCategory,
  onSelectCategory,
  onOpenProject,
  failedImages,
  onImageError,
}: HorizontalShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(scrollYProgress, [0.06, 0.94], ["0%", "-64%"]);
  const progressWidth = useTransform(scrollYProgress, [0.06, 0.94], ["0%", "100%"]);

  const jumpToProject = (index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, container.offsetHeight - window.innerHeight);
    const ratios = [0.04, 0.5, 0.96];
    window.scrollTo({
      top: docTop + scrollable * (ratios[index] ?? 0),
      behavior: "smooth",
    });
  };

  return (
    <div ref={containerRef} className="relative hidden h-[240vh] lg:block">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center overflow-hidden py-8">
        {/* Sticky Header + Controls */}
        <div className="mx-auto mb-8 flex w-full max-w-[1320px] items-end justify-between gap-6 px-6">
          <div>
            <p className="font-mono text-xs tracking-wider text-cyan-400">
              03. Selected Works
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 xl:text-5xl [text-wrap:balance]">
              Featured Projects
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Chapter Jump Controls */}
            <div className="flex items-center gap-1 rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-1">
              {projects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToProject(idx)}
                  className="rounded-lg px-2.5 py-1.5 font-mono text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {p.indexNumber}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-[0_0_16px_rgba(37,99,235,0.4)]"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Horizontal Cinema Rail */}
        <div className="mx-auto w-full max-w-[1320px] px-6">
          <motion.div
            style={{ x: trackX }}
            className="flex w-max items-stretch gap-8 will-change-transform"
          >
            {projects.map((project) => {
              const showImage = Boolean(project.image && !failedImages[project.id]);
              const accent = PROJECT_ACCENTS[project.id] ?? PROJECT_ACCENTS["brewnet-cafe"];

              return (
                <div
                  key={project.id}
                  className="w-[min(78vw,960px)] shrink-0"
                >
                  <Tilt3DCard
                    maxTilt={4}
                    onClick={() => onOpenProject(project)}
                    className={`group grid h-full cursor-pointer grid-cols-12 overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-[#0b1122]/85 to-[#070a14]/95 transition-colors duration-300 ${accent.border} shadow-[0_24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]`}
                  >
                    {/* Visual Screenshot Spread */}
                    <div className="relative col-span-7 overflow-hidden border-r border-zinc-800/80 bg-zinc-950 min-h-[380px]">
                      {showImage ? (
                        <>
                          <img
                            src={project.image}
                            alt={project.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() => onImageError(project.id)}
                            className="ken-burns-slow h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                          />
                          <div
                            className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${accent.glow}`}
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-zinc-950/80" />
                        </>
                      ) : (
                        <ProjectVisualFallback project={project} />
                      )}
                    </div>

                    {/* Editorial Copy Spread */}
                    <div className="relative z-10 col-span-5 flex flex-col justify-between p-8">
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono tabular-nums ${accent.tag}`}>
                              {project.indexNumber} / 03
                            </span>
                            <span aria-hidden="true">·</span>
                            <ProjectIcon
                              iconKey={project.icon}
                              className={`h-3.5 w-3.5 ${accent.tag}`}
                            />
                            <span>{project.category}</span>
                          </div>
                          <span className="font-mono tabular-nums text-zinc-500">
                            {project.year}
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-zinc-50 transition-colors group-hover:text-cyan-300 xl:text-3xl">
                          {project.title}
                        </h3>

                        <p className="mt-1.5 text-xs font-medium text-zinc-400">
                          {project.subtitle}
                        </p>

                        <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                          {project.summary}
                        </p>

                        {project.disclaimer && (
                          <p className="mt-3 text-xs leading-relaxed text-amber-300/90">
                            Note: {project.disclaimer}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 space-y-5 border-t border-zinc-800/80 pt-5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-zinc-400">
                          {project.stack.map((tech, tIdx) => (
                            <span key={tech} className="inline-flex items-center gap-2">
                              <motion.span
                                whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                                transition={{ duration: 0.15 }}
                                className="relative text-zinc-400 transition-colors group-hover:text-zinc-200 hover:text-cyan-300"
                              >
                                {tech}
                              </motion.span>
                              {tIdx < project.stack.length - 1 && (
                                <span className="text-zinc-700" aria-hidden="true">
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </div>

                        <div
                          className="relative z-20 flex flex-wrap items-center justify-between gap-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <Magnetic strength={0.2}>
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(37,99,235,0.35)] hover:bg-blue-500 hover:shadow-[0_0_22px_rgba(56,189,248,0.45)] transition-all whitespace-nowrap"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Live Demo</span>
                              </a>
                            </Magnetic>

                            {project.repoUrl && (
                              <Magnetic strength={0.2}>
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950/90 px-3.5 text-xs font-medium text-zinc-200 hover:border-cyan-400/40 hover:text-white transition-colors whitespace-nowrap"
                                >
                                  <GithubIcon className="h-3.5 w-3.5" />
                                  <span>GitHub</span>
                                </a>
                              </Magnetic>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenProject(project);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <span>Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                </div>
              );
            })}
          </motion.div>

          {/* Subtle Horizontal Scroll Progress Rail */}
          <div className="mt-7 flex items-center gap-4">
            <span className="font-mono text-xs text-zinc-500">Scroll Gallery</span>
            <div className="relative h-px flex-1 overflow-hidden bg-zinc-800">
              <motion.div
                style={{ width: progressWidth }}
                className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400"
              />
            </div>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              01 — 03
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects() {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();

  const filteredProjects =
    selectedCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  const useHorizontalDesktop =
    selectedCategory === "All" && !shouldReduceMotion;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
      }
    };
    if (activeProject) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeProject]);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="projects"
      className="relative border-t border-zinc-800/80"
    >
      {/* Desktop Scroll-Linked Horizontal Project Showcase (when showing All) */}
      {useHorizontalDesktop && (
        <HorizontalProjectTrack
          projects={PROJECTS}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenProject={setActiveProject}
          failedImages={failedImages}
          onImageError={handleImageError}
        />
      )}

      {/* Responsive Grid View (Mobile/Tablet always, or Desktop when filtered/reduced-motion) */}
      <div
        className={`mx-auto max-w-[1320px] px-6 py-24 md:py-28 ${
          useHorizontalDesktop ? "lg:hidden" : "block"
        }`}
      >
        <div className="mb-12 flex flex-col gap-6 border-b border-zinc-800/80 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-wider text-cyan-400">
              03. Selected Works
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl [text-wrap:balance]">
              Featured Projects
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-xl border border-zinc-800 bg-zinc-900/70 p-1 md:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-[0_0_16px_rgba(37,99,235,0.4)]"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, idx) => {
            const showImage = Boolean(project.image && !failedImages[project.id]);
            const accent = PROJECT_ACCENTS[project.id] ?? PROJECT_ACCENTS["brewnet-cafe"];

            return (
              <motion.div
                key={project.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full"
              >
                <Tilt3DCard
                  maxTilt={6}
                  onClick={() => setActiveProject(project)}
                  className={`group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/85 to-[#070a14]/95 transition-all duration-300 ${accent.border} shadow-[0_20px_50px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.06)]`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-800/80 bg-zinc-950">
                    {showImage ? (
                      <>
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() => handleImageError(project.id)}
                          className="ken-burns-slow h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-zinc-950/80" />
                      </>
                    ) : (
                      <ProjectVisualFallback project={project} />
                    )}
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-4 text-xs text-zinc-400">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono tabular-nums ${accent.tag}`}>
                            {project.indexNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <ProjectIcon
                            iconKey={project.icon}
                            className={`h-3.5 w-3.5 ${accent.tag}`}
                          />
                          <span>{project.category}</span>
                        </div>
                        <span className="font-mono tabular-nums text-zinc-500">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-zinc-100 transition-colors duration-200 group-hover:text-cyan-300">
                        {project.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
                        {project.summary}
                      </p>

                      {project.disclaimer && (
                        <p className="mt-3 text-xs leading-relaxed text-amber-300/90">
                          Note: {project.disclaimer}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 space-y-4 border-t border-zinc-800/80 pt-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-zinc-400">
                        {project.stack.slice(0, 4).map((tech, tIdx, arr) => (
                          <span key={tech} className="inline-flex items-center gap-2">
                            <motion.span
                              whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                              transition={{ duration: 0.15 }}
                              className="text-zinc-400 transition-colors group-hover:text-zinc-200 hover:text-cyan-300"
                            >
                              {tech}
                            </motion.span>
                            {tIdx < arr.length - 1 && (
                              <span className="text-zinc-700" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>

                      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
                        <div
                          className="flex flex-wrap items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Magnetic strength={0.2}>
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white shadow-[0_0_14px_rgba(37,99,235,0.35)] hover:bg-blue-500 transition-all whitespace-nowrap"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Live Demo</span>
                            </a>
                          </Magnetic>

                          {project.repoUrl && (
                            <Magnetic strength={0.2}>
                              <a
                                href={project.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950/90 px-3 text-xs font-medium text-zinc-200 hover:border-cyan-400/40 hover:text-white transition-colors whitespace-nowrap"
                              >
                                <GithubIcon className="h-3.5 w-3.5" />
                                <span>GitHub</span>
                              </a>
                            </Magnetic>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveProject(project);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-cyan-400 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={() => setActiveProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-6 py-4 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <span className="font-mono text-cyan-400 tabular-nums">
                    {activeProject.indexNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <ProjectIcon
                    iconKey={activeProject.icon}
                    className="h-4 w-4 text-blue-400"
                  />
                  <span>{activeProject.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeProject.year}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="aspect-[16/9] w-full overflow-hidden border-b border-zinc-800 bg-zinc-950">
                {!failedImages[activeProject.id] ? (
                  <img
                    src={activeProject.image}
                    alt={activeProject.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(activeProject.id)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProjectVisualFallback project={activeProject} />
                )}
              </div>

              <div className="p-6 sm:p-8">
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl"
                >
                  {activeProject.title}
                </h3>
                <p className="mt-1 text-base text-zinc-300">
                  {activeProject.subtitle}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                  {activeProject.summary}
                </p>

                {activeProject.disclaimer && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <span>{activeProject.disclaimer}</span>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-1 gap-4 border-y border-zinc-800 py-5 sm:grid-cols-3">
                  {activeProject.metrics.map((m) => (
                    <div key={m.label}>
                      <span className="block text-xs text-zinc-500">{m.label}</span>
                      <span className="mt-1 block font-mono text-lg font-semibold text-zinc-100 tabular-nums">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-cyan-400">
                      Architecture
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      {activeProject.architecture}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-cyan-400">
                      Key Features &amp; Capabilities
                    </h4>
                    <ul className="mt-2 space-y-2 text-sm text-zinc-300">
                      {activeProject.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-400"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold tracking-wide text-cyan-400">
                      Focus Areas
                    </h4>
                    <p className="mt-2 font-mono text-xs text-zinc-300">
                      {activeProject.stack.join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-zinc-800 pt-6">
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {activeProject.liveLabel
                        ? `Open ${activeProject.liveLabel}`
                        : "Open Live Demo"}
                    </span>
                  </a>

                  {activeProject.repoUrl && (
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-700 px-5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                    >
                      <GithubIcon className="h-4 w-4" />
                      <span>View Source on GitHub</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
