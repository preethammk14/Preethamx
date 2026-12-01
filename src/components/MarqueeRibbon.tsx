interface MarqueeRibbonProps {
  items?: string[];
}

const DEFAULT_ITEMS = [
  "Preetham MK",
  "Full Stack Web Development Intern · CodeAlpha",
  "BrewNet Cafe",
  "TradeAI v2 Research Lab",
  "Bharat Explorer",
  "PESITM Shivamogga · 8.73 CGPA",
  "Smart India Hackathon",
];

export function MarqueeRibbon({ items = DEFAULT_ITEMS }: MarqueeRibbonProps) {
  const row = items.join("  ·  ") + "  ·  ";

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-zinc-800/80 bg-[#070913]/85 py-3.5 select-none"
    >
      <div className="marquee-track flex w-max whitespace-nowrap font-mono text-xs tracking-wider text-zinc-400">
        <span className="pr-2">{row}</span>
        <span className="pr-2">{row}</span>
        <span className="pr-2">{row}</span>
        <span className="pr-2">{row}</span>
      </div>
    </div>
  );
}
