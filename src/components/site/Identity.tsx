import { cn } from "@/lib/utils";
import { LEVELS, type CampusUser, type Verification } from "@/lib/mock-data";
import { BadgeCheck, Crown, Flag, FlaskConical, Rocket, Trophy, Sparkles, ShieldCheck, Clock, Zap } from "lucide-react";
import type { ReactNode } from "react";

const VERIF_META: Record<Verification, { icon: typeof BadgeCheck; tone: string; tip: string }> = {
  "Verified Student":      { icon: BadgeCheck,   tone: "text-electric",          tip: "Email-verified via campus domain" },
  "Top Freelancer":        { icon: Trophy,       tone: "text-[oklch(0.82_0.17_80)]", tip: "Top 1% of earners this quarter" },
  "Top Client":            { icon: Crown,        tone: "text-[oklch(0.82_0.17_80)]", tip: "Hired 10+ students with great reviews" },
  "Startup Founder":       { icon: Rocket,       tone: "text-violet-accent",     tip: "Verified founder of a Camet startup" },
  "Campus Ambassador":     { icon: Flag,         tone: "text-electric",          tip: "Official ambassador for their campus" },
  "Research Contributor":  { icon: FlaskConical, tone: "text-[oklch(0.72_0.17_160)]", tip: "Contributed to a published research project" },
};

export function VerificationBadges({ items, size = "sm" }: { items: Verification[]; size?: "sm" | "md" }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((v) => {
        const m = VERIF_META[v];
        const Icon = m.icon;
        return (
          <span
            key={v}
            title={m.tip}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border border-soft bg-white/[0.04] backdrop-blur",
              size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
            )}
          >
            <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5", m.tone)} />
            <span className="text-foreground/80">{v}</span>
          </span>
        );
      })}
    </div>
  );
}

export function CampusBadge({ user }: { user: Pick<CampusUser["profile"], "university" | "department" | "year"> }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-soft bg-white/[0.04] px-2.5 py-1 text-[11px] text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-electric" />
      <span className="text-foreground/90">{user.university}</span>
      <span className="text-muted-foreground/60">•</span>
      <span>{user.department}</span>
      <span className="text-muted-foreground/60">•</span>
      <span>{user.year}</span>
    </span>
  );
}

export function Avatar({ initials, ring, size = 40 }: { initials: string; ring?: boolean; size?: number }) {
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-full text-xs font-semibold text-foreground/90",
        "bg-[conic-gradient(at_30%_30%,oklch(0.72_0.19_250),oklch(0.66_0.24_295),oklch(0.72_0.17_160),oklch(0.72_0.19_250))]",
      )}
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-[2px] grid place-items-center rounded-full bg-surface">{initials}</div>
      {ring && <div className="absolute -inset-1 rounded-full ring-1 ring-electric/40 animate-pulse-glow" />}
    </div>
  );
}

export function ReputationMeter({ user, compact = false }: { user: CampusUser; compact?: boolean }) {
  const level = LEVELS[user.level - 1];
  const next = (LEVELS as ReadonlyArray<typeof level>)[user.level] ?? level;
  const pct = Math.min(100, Math.round((user.xp / 1000) * 100));
  return (
    <div className={cn("rounded-2xl border border-soft bg-surface/60 p-5 backdrop-blur overflow-hidden relative", compact && "p-4")}>
      <div className="absolute -inset-px opacity-30 pointer-events-none" style={{ background: `radial-gradient(60% 80% at 20% 0%, ${level.color}, transparent 60%)` }} />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-soft bg-white/[0.04]">
            <Sparkles className="h-4 w-4" style={{ color: level.color }} />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Level {level.n} • {user.rep.toLocaleString()} REP</div>
            <div className="text-base font-semibold tracking-tight">{level.name}</div>
          </div>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          Next: <span className="text-foreground/90">{next.name}</span>
          <div className="text-[11px]">{1000 - user.xp} XP to go</div>
        </div>
      </div>
      <div className="relative mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${level.color}, ${next.color})`,
            boxShadow: `0 0 24px ${level.color}`,
          }}
        />
      </div>
      {!compact && (
        <div className="relative mt-4 grid grid-cols-5 gap-1.5">
          {LEVELS.map((l) => (
            <div key={l.n} className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "h-1.5 w-full rounded-full transition",
                  l.n <= user.level ? "" : "bg-white/[0.06]",
                )}
                style={l.n <= user.level ? { background: l.color } : undefined}
              />
              <span className={cn("text-[10px]", l.n === user.level ? "text-foreground" : "text-muted-foreground")}>{l.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TrustScore({ user }: { user: CampusUser }) {
  const items: { icon: typeof ShieldCheck; label: string; value: ReactNode }[] = [
    { icon: ShieldCheck, label: "Completion",     value: `${user.trust.completion}%` },
    { icon: Zap,         label: "Response",       value: `${user.trust.response}%` },
    { icon: Clock,       label: "Avg delivery",   value: `${user.trust.deliveryHrs}h` },
    { icon: Trophy,      label: "Projects",       value: user.trust.projects },
  ];
  const verifs = [
    ["ID verified", user.trust.idVerified],
    ["Skill verified", user.trust.skillVerified],
    ["Portfolio verified", user.trust.portfolioVerified],
  ] as const;
  return (
    <div className="rounded-2xl border border-soft bg-surface/60 p-5 backdrop-blur">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-muted-foreground">Trust score</div>
          <div className="text-2xl font-semibold tracking-tight text-gradient-brand">
            {Math.round((user.trust.completion + user.trust.response) / 2)}
            <span className="text-sm text-muted-foreground"> / 100</span>
          </div>
        </div>
        <div className="rounded-full border border-soft bg-white/[0.04] px-2 py-1 text-[10px] text-foreground/80">
          Verified
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {items.map((i) => {
          const Icon = i.icon;
          return (
            <div key={i.label} className="rounded-xl border border-soft bg-white/[0.03] p-3">
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <Icon className="h-3.5 w-3.5 text-electric" /> {i.label}
              </div>
              <div className="mt-1 text-base font-semibold">{i.value}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {verifs.map(([label, ok]) => (
          <span key={label} className={cn(
            "inline-flex items-center gap-1 rounded-full border border-soft px-2 py-0.5 text-[10px]",
            ok ? "bg-[oklch(0.72_0.17_160/0.12)] text-[oklch(0.85_0.17_160)]" : "bg-white/[0.03] text-muted-foreground"
          )}>
            <BadgeCheck className="h-3 w-3" /> {label}
          </span>
        ))}
      </div>
    </div>
  );
}
