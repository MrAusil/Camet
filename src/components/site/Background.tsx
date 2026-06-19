export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-aurora opacity-80" />
      <div className="absolute inset-0 bg-grid animate-grid-pan opacity-[0.5] mask-fade-b" />
      <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-3xl opacity-50"
           style={{ background: "radial-gradient(closest-side, oklch(0.72 0.19 250 / 0.55), transparent)" }} />
      <div className="absolute top-40 right-[-120px] h-[420px] w-[420px] rounded-full blur-3xl opacity-50 animate-float"
           style={{ background: "radial-gradient(closest-side, oklch(0.66 0.24 295 / 0.55), transparent)" }} />
      <div className="absolute bottom-[-100px] left-[-60px] h-[360px] w-[360px] rounded-full blur-3xl opacity-40 animate-float"
           style={{ background: "radial-gradient(closest-side, oklch(0.72 0.17 200 / 0.55), transparent)", animationDelay: "-3s" }} />
    </div>
  );
}

export function GridBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-dotgrid opacity-60 mask-fade-b" />
  );
}
