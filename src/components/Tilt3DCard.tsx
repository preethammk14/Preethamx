import { useRef, useState } from "react";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
}

export function Tilt3DCard({
  children,
  className = "",
  onClick,
  maxTilt = 7,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState(
    "perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)"
  );
  const [shadowOffset, setShadowOffset] = useState({ x: 0, y: 18, active: false });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType === "touch" ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    setTransform(
      `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) translateZ(14px)`
    );
    setShadowOffset({
      x: Number(((0.5 - px) * 26).toFixed(1)),
      y: Number(((0.5 - py) * 22 + 20).toFixed(1)),
      active: true,
    });
    setGlare({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handlePointerLeave = () => {
    setTransform(
      "perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)"
    );
    setShadowOffset({ x: 0, y: 18, active: false });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform,
        transformStyle: "preserve-3d",
        boxShadow: shadowOffset.active
          ? `${shadowOffset.x}px ${shadowOffset.y}px 44px rgba(2, 6, 23, 0.72), 0 0 28px rgba(56, 189, 248, 0.14)`
          : "0 18px 36px rgba(2, 6, 23, 0.42)",
        transition: glare.opacity
          ? "transform 105ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 140ms ease-out"
          : "transform 380ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 380ms ease-out",
      }}
      className={`group/tilt relative rounded-2xl will-change-transform ${className}`}
    >
      {/* Top chamfer light catch + cyan/blue/violet hover rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px z-0 rounded-2xl opacity-35 transition-opacity duration-300 group-hover/tilt:opacity-100"
        style={{
          background:
            "linear-gradient(135deg, rgba(56,189,248,0.42), rgba(59,130,246,0.22) 48%, rgba(139,92,246,0.38))",
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask:
            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: "1px",
        }}
      />

      {/* Dynamic 3D specular highlight following pointer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-200"
        style={{
          opacity: glare.opacity * 0.55,
          background: `radial-gradient(460px circle at ${glare.x}% ${glare.y}%, rgba(56, 189, 248, 0.2), rgba(139, 92, 246, 0.1) 40%, transparent 72%)`,
        }}
      />
      {children}
    </div>
  );
}
