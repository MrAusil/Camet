import type { ReactNode } from "react";
import { EyebrowChip } from "./Primitives";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="relative border-b border-soft">
      <div className="absolute inset-0 -z-10 opacity-60"
        style={{ background: "radial-gradient(60% 80% at 15% 0%, oklch(0.72 0.19 250 / 0.18), transparent 60%), radial-gradient(40% 60% at 90% 10%, oklch(0.66 0.24 295 / 0.14), transparent 60%)" }} />
      <div className="mx-auto max-w-7xl px-5 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            {eyebrow && <EyebrowChip>{eyebrow}</EyebrowChip>}
            <h1 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight text-gradient leading-[1.05]">{title}</h1>
            {description && <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      </div>
    </div>
  );
}

export function StatTile({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div className="rounded-2xl border border-soft bg-surface/50 backdrop-blur p-5">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight" style={{ color: accent }}>{value}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "success" | "warning" | "danger" | "info" }) {
  const map = {
    default: "bg-white/[0.06] text-muted-foreground border-white/10",
    success: "bg-success/15 text-success border-success/30",
    warning: "bg-warning/15 text-warning border-warning/30",
    danger: "bg-destructive/15 text-destructive border-destructive/30",
    info: "bg-electric/15 text-electric border-electric/30",
  } as const;
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${map[tone]}`}>{children}</span>;
}
