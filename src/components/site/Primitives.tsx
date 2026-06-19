import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Section({ className, children, ...rest }: HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("relative mx-auto w-full max-w-7xl px-5 py-24 md:py-32", className)} {...rest}>
      {children}
    </section>
  );
}

export function EyebrowChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-electric animate-pulse-glow" />
      {children}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <EyebrowChip>{eyebrow}</EyebrowChip>}
      <h2 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight text-gradient leading-[1.05]">
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-base md:text-lg text-muted-foreground leading-relaxed">{description}</p>
      )}
    </div>
  );
}

export function Card({ className, children, onMouseMove, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-soft bg-surface/60 backdrop-blur p-6 shadow-card hover-lift overflow-hidden",
        className
      )}
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        (e.currentTarget as HTMLElement).style.setProperty("--x", `${e.clientX - r.left}px`);
        (e.currentTarget as HTMLElement).style.setProperty("--y", `${e.clientY - r.top}px`);
        onMouseMove?.(e);
      }}
      {...rest}
    >
      {/* Glow follow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(420px circle at var(--x,50%) var(--y,0%), oklch(0.72 0.19 250 / 0.12), transparent 40%)",
        }}
      />
      {/* Inner highlight */}
      <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      {children}
    </div>
  );
}

export function PrimaryButton({
  children, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "group relative inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium press",
        "bg-foreground text-background hover:bg-foreground/90 transition-colors",
        "shadow-[0_10px_30px_-10px_oklch(0.72_0.19_250/0.55)]",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border border-soft bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-foreground/90 hover:bg-white/[0.06] hover:border-white/15 transition press",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function StatNumber({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-soft bg-surface/40 p-6 backdrop-blur">
      <div className="text-3xl md:text-4xl font-semibold tracking-tight text-gradient-brand">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

export function KBD({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
      {children}
    </kbd>
  );
}
