import { useState } from "react";
import { AmbientBackground } from "./components/AmbientBackground";
import { ScrollProgress } from "./components/ScrollProgress";
import { MagicalCursor } from "./components/MagicalCursor";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { MarqueeRibbon } from "./components/MarqueeRibbon";
import { About } from "./components/About";
import { Experience } from "./components/Experience";
import { Achievements } from "./components/Achievements";
import { Projects } from "./components/Projects";
import { Skills } from "./components/Skills";
import { DeveloperTerminal } from "./components/DeveloperTerminal";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { ResumeModal } from "./components/ResumeModal";
import { CinematicIntro } from "./components/CinematicIntro";

export default function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  return (
    <div className="relative min-h-screen bg-[#06070c] text-zinc-100">
      <CinematicIntro open={introOpen} onComplete={() => setIntroOpen(false)} />
      <AmbientBackground />
      <MagicalCursor />
      <ScrollProgress />
      <div className="relative z-10">
        <Navbar onOpenResume={() => setResumeOpen(true)} />
        <main>
          <Hero
            onOpenResume={() => setResumeOpen(true)}
            onReplayIntro={() => setIntroOpen(true)}
          />
          <MarqueeRibbon />
          <About />
          <Experience />
          <Achievements />
          <Projects />
          <Skills />
          <DeveloperTerminal onOpenResume={() => setResumeOpen(true)} />
          <Contact />
        </main>
        <Footer
          onOpenResume={() => setResumeOpen(true)}
          onReplayIntro={() => setIntroOpen(true)}
        />
      </div>
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
