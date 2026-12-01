import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Printer, X } from "lucide-react";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE,
  HACKATHONS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from "../data/portfolio";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
          >
            {/* Modal Toolbar */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-900/95 px-6 py-4 backdrop-blur-md no-print">
              <h2
                id="resume-modal-title"
                className="text-sm font-semibold text-zinc-100"
              >
                Curriculum Vitae · {PROFILE.name}
              </h2>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print</span>
                </button>
                <a
                  href={PROFILE.resumePdfUrl}
                  download="Preetham_MK_Resume.pdf"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Resume Sheet */}
            <div className="space-y-7 p-6 sm:p-10">
              <div className="border-b border-zinc-800 pb-6">
                <h3 className="text-2xl font-bold tracking-tight text-zinc-50">
                  {PROFILE.fullName}
                </h3>
                <p className="mt-1 text-sm text-blue-400">
                  {PROFILE.headline}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-400">
                  <span>{PROFILE.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PROFILE.email}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PROFILE.location}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-400">
                  <span>{PROFILE.linkedinDisplay}</span>
                  <span aria-hidden="true">·</span>
                  <span>{PROFILE.githubDisplay}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Summary
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {PROFILE.bio}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Education
                </h4>
                <div className="mt-3 space-y-3">
                  {EDUCATION.map((edu) => (
                    <div
                      key={edu.institution}
                      className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline"
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-100">
                          {edu.institution}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {edu.degree} · {edu.period}
                        </p>
                        {edu.details && (
                          <p className="mt-0.5 font-mono text-xs text-zinc-400 tabular-nums">
                            {edu.details}
                          </p>
                        )}
                      </div>
                      <span className="font-mono text-xs font-semibold text-cyan-400 tabular-nums shrink-0">
                        {edu.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Experience
                </h4>
                <div className="mt-2 space-y-3">
                  {EXPERIENCE.map((exp) => (
                    <div key={exp.organization}>
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="text-sm font-semibold text-zinc-100">
                          {exp.role} · {exp.organization}
                        </p>
                        <span className="font-mono text-xs text-zinc-400">
                          {exp.period}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {exp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Projects
                </h4>
                <div className="mt-3 space-y-4">
                  {PROJECTS.map((project) => (
                    <div
                      key={project.id}
                      className="border-b border-zinc-800/70 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="text-sm font-semibold text-zinc-100">
                          {project.title}
                        </p>
                        <span className="font-mono text-xs text-zinc-500">
                          {project.subtitle}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {project.summary}
                      </p>
                      {project.disclaimer && (
                        <p className="mt-1 text-[11px] text-amber-300/90">
                          Note: {project.disclaimer}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Technical Skills &amp; Strengths
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.title}>
                      <p className="text-xs font-semibold text-zinc-200">
                        {group.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {group.items.join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Certifications
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                    {CERTIFICATIONS.map((cert) => (
                      <li key={cert.title}>
                        <span className="font-medium text-zinc-100">{cert.title}</span>
                        {" — "}
                        <span className="text-zinc-400">
                          {cert.issuer}
                          {cert.date ? ` (${cert.date})` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Hackathon
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                    {HACKATHONS.map((item) => (
                      <li key={item.name}>
                        <span className="font-medium text-zinc-100">{item.name}</span>
                        {" — "}
                        <span className="text-zinc-400">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
