import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon, title, description, action, secondary, hint, className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  secondary?: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-3xl border border-soft bg-surface/40 p-10 md:p-14 text-center animate-fade-up",
      className
    )}>
      <div className="absolute inset-0 bg-aurora opacity-30 pointer-events-none" />
      <div className="absolute inset-0 bg-grid opacity-[0.15] mask-fade-b pointer-events-none" />
      <div className="relative">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-soft bg-white/[0.04] text-3xl shadow-glow animate-scale-in">
          <span className="animate-float">{icon ?? "✨"}</span>
        </div>
        <h3 className="mt-6 text-xl font-semibold tracking-tight text-gradient">{title}</h3>
        {description && (
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
        {(action || secondary) && (
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2">
            {action}
            {secondary}
          </div>
        )}
        {hint && (
          <p className="mx-auto mt-5 max-w-sm text-[11px] uppercase tracking-wider text-muted-foreground/70">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

export function Shimmer({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-soft bg-surface/40 p-5 overflow-hidden">
      <Shimmer className="aspect-[16/10] w-full rounded-xl" />
      <div className="mt-4 flex items-center gap-2.5">
        <Shimmer className="h-7 w-7 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Shimmer className="h-3 w-1/3" />
          <Shimmer className="h-2.5 w-1/4" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Shimmer className="h-3.5 w-full" />
        <Shimmer className="h-3.5 w-4/5" />
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Shimmer className="h-3 w-16" />
        <Shimmer className="h-5 w-14" />
      </div>
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-soft bg-surface/40 p-4">
      <Shimmer className="h-10 w-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <Shimmer className="h-3 w-1/3" />
        <Shimmer className="h-2.5 w-2/3" />
      </div>
      <Shimmer className="h-6 w-20 rounded-md" />
    </div>
  );
}
