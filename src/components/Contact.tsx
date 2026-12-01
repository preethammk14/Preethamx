import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { PROFILE } from "../data/portfolio";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Magnetic } from "./Magnetic";
import { Tilt3DCard } from "./Tilt3DCard";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function Contact() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (trimmedMessage.length < 10) {
      setError("Please include a brief message (at least 10 characters).");
      return;
    }

    const mailSubject = encodeURIComponent(
      form.subject.trim() || `Portfolio Inquiry from ${trimmedName}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`
    );

    setSubmitted(true);
    window.location.href = `mailto:${PROFILE.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1320px] border-t border-zinc-800/80 px-6 py-20 md:py-28"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Column: Oversized Editorial Contact Invitation */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <p className="font-mono text-xs tracking-wider text-cyan-400">
            05. Contact
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:leading-[1.06] [text-wrap:balance]">
            Let&apos;s Build Something Meaningful
          </h2>
          <p className="mt-5 text-base leading-relaxed text-zinc-400">
            Based in {PROFILE.location}. Currently working as a Full Stack Web Development Intern at CodeAlpha and open to software engineering &amp; AI collaborations.
          </p>

          <div className="mt-9 space-y-4 border-t border-zinc-800/80 pt-8">
            <Tilt3DCard maxTilt={4}>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-gradient-to-b from-[#0b1122]/80 to-[#070a14]/90 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="min-w-0">
                  <span className="block text-xs text-zinc-500">Direct Email</span>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="mt-0.5 block truncate font-mono text-sm text-zinc-100 hover:text-cyan-400 transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                </div>
                <Magnetic strength={0.2}>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy email address"
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-300 hover:border-cyan-400/50 hover:text-white transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                        <span className="text-cyan-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </Magnetic>
              </div>
            </Tilt3DCard>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Magnetic className="w-full" strength={0.16}>
                <a
                  href={`tel:${PROFILE.phone}`}
                  className="flex h-12 items-center gap-3 rounded-xl border border-zinc-800 bg-[#0b1122]/75 px-4 text-sm text-zinc-200 hover:border-cyan-400/40 hover:text-white transition-all"
                >
                  <Phone className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                  <span className="font-mono text-xs tabular-nums">{PROFILE.phone}</span>
                </a>
              </Magnetic>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-zinc-800 bg-[#0b1122]/75 px-4 text-sm text-zinc-300">
                <MapPin className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                <span className="truncate text-xs">{PROFILE.location}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Magnetic className="w-full" strength={0.18}>
                <motion.a
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-[#0b1122]/75 px-4 text-sm font-medium text-zinc-200 hover:border-cyan-400/50 hover:text-white hover:shadow-[0_0_20px_rgba(34,211,238,0.16)] transition-all"
                >
                  <GithubIcon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  <span>GitHub</span>
                </motion.a>
              </Magnetic>
              <Magnetic className="w-full" strength={0.18}>
                <motion.a
                  whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-[#0b1122]/75 px-4 text-sm font-medium text-zinc-200 hover:border-blue-400/50 hover:text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.16)] transition-all"
                >
                  <LinkedinIcon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  <span>LinkedIn</span>
                </motion.a>
              </Magnetic>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Contact Form */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <Tilt3DCard maxTilt={3}>
            <div className="rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0b1122]/85 to-[#070a14]/95 p-6 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 lg:p-10">
              {submitted ? (
                <div className="flex flex-col items-start gap-4 py-8">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-zinc-100">
                      Mail Draft Prepared
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      Your default email client has been opened with a message addressed to{" "}
                      <span className="font-mono text-zinc-200">{PROFILE.email}</span>. You can also send another message anytime.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: "", email: "", subject: "", message: "" });
                      }}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-700 px-4 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Send Another Note
                    </button>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open Email App</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        className="mt-2 h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950/90 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="mt-2 h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950/90 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Internship, project collaboration, or inquiry"
                      className="mt-2 h-11 w-full rounded-lg border border-zinc-800 bg-zinc-950/90 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell me about your team, project, or idea..."
                      className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950/90 p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-400 focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-zinc-500">
                      Opens your email client pre-addressed to {PROFILE.email}
                    </span>
                    <Magnetic>
                      <button
                        type="submit"
                        className="group relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 p-[1px] text-sm font-semibold text-white shadow-[0_0_22px_rgba(37,99,235,0.35)] hover:shadow-[0_0_32px_rgba(56,189,248,0.48)] active:scale-[0.98] transition-all duration-200 whitespace-nowrap cursor-pointer"
                      >
                        <span className="inline-flex h-full items-center gap-2 rounded-[7px] bg-zinc-950/35 px-5 transition-colors group-hover:bg-transparent">
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>Send Message</span>
                        </span>
                      </button>
                    </Magnetic>
                  </div>
                </form>
              )}
            </div>
          </Tilt3DCard>
        </motion.div>
      </div>
    </section>
  );
}
