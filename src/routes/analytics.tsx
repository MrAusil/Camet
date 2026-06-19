import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, SectionHeader } from "@/components/site/Primitives";
import { TrendingUp, Eye, MousePointerClick, Users, Repeat, Star, Briefcase, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Camet" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const [tab, setTab] = useState<"Freelancer" | "Client">("Freelancer");
  return (
    <SiteShell>
      <Section className="py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <SectionHeader eyebrow="Analytics" title="Know what's working." description="Real-time signal on revenue, traffic, conversion, and reputation." />
          <div className="inline-flex rounded-xl border border-soft bg-surface p-1">
            {(["Freelancer", "Client"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("rounded-lg px-3 py-1.5 text-xs", tab === t ? "bg-white/[0.08] text-foreground" : "text-muted-foreground")}>{t}</button>
            ))}
          </div>
        </div>

        {tab === "Freelancer" ? <FreelancerAnalytics /> : <ClientAnalytics />}
      </Section>
    </SiteShell>
  );
}

function KPI({ icon, label, value, delta, tone = "up" }: { icon: React.ReactNode; label: string; value: string; delta?: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-2xl border border-soft bg-surface/60 p-5 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">{icon}{label}</div>
        {delta && <span className={cn("text-[11px]", tone === "up" ? "text-[oklch(0.85_0.17_160)]" : "text-destructive")}>{delta}</span>}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-gradient-brand">{value}</div>
    </div>
  );
}

function Sparkline({ values, color = "var(--electric)" }: { values: number[]; color?: string }) {
  const w = 280, h = 70;
  const max = Math.max(...values), min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-16">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#sg)" />
    </svg>
  );
}

function FreelancerAnalytics() {
  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={<Wallet className="h-3.5 w-3.5" />} label="Revenue (30d)" value="₹84,200" delta="+24%" />
        <KPI icon={<Eye className="h-3.5 w-3.5" />} label="Gig views" value="12,480" delta="+11%" />
        <KPI icon={<MousePointerClick className="h-3.5 w-3.5" />} label="Conversion" value="6.2%" delta="+0.8 pp" />
        <KPI icon={<Repeat className="h-3.5 w-3.5" />} label="Repeat clients" value="38%" delta="+5 pp" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-soft bg-surface/60 p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Revenue trend</div>
            <span className="text-[11px] text-muted-foreground">Last 30 days</span>
          </div>
          <Sparkline values={[3,4,3.5,5,4,6,7,6.5,8,9,8,10,12,11,13,14,13,15,16,18,17,19,21,22,24,23,26,28,27,30]} />
        </div>
        <div className="rounded-2xl border border-soft bg-surface/60 p-5">
          <div className="text-sm font-semibold">Top skills</div>
          <ul className="mt-3 space-y-2 text-sm">
            {[["UI Design", 92], ["Webflow", 81], ["React", 74], ["Framer", 62]].map(([s, p]) => (
              <li key={s as string}>
                <div className="flex justify-between text-xs"><span>{s}</span><span className="text-muted-foreground">{p}%</span></div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-white/[0.05]">
                  <div className="h-full rounded-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${p}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ClientAnalytics() {
  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI icon={<Wallet className="h-3.5 w-3.5" />} label="Total spend" value="₹2.4L" delta="+18%" />
        <KPI icon={<Briefcase className="h-3.5 w-3.5" />} label="Projects posted" value="22" delta="+4" />
        <KPI icon={<Users className="h-3.5 w-3.5" />} label="Talent hired" value="14" />
        <KPI icon={<Star className="h-3.5 w-3.5" />} label="Avg rating given" value="4.8" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-soft bg-surface/60 p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Spend over time</div>
            <span className="text-[11px] text-muted-foreground">Last 6 months</span>
          </div>
          <Sparkline values={[12, 18, 16, 22, 28, 36, 31, 42, 48, 51, 55, 62]} color="oklch(0.66 0.24 295)" />
        </div>
        <div className="rounded-2xl border border-soft bg-surface/60 p-5">
          <div className="text-sm font-semibold">Success rate</div>
          <div className="mt-3 text-3xl font-semibold tracking-tight text-gradient-brand">96%</div>
          <p className="mt-1 text-xs text-muted-foreground">Projects delivered on time, accepted on first review.</p>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-[oklch(0.85_0.17_160)]"><TrendingUp className="h-3 w-3" /> +3 pp vs last quarter</div>
        </div>
      </div>
    </div>
  );
}
