import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Rocket, TrendingUp, Eye, Target } from "lucide-react";

export const Route = createFileRoute("/boost")({
  head: () => ({ meta: [{ title: "Boost — Camet" }] }),
  component: Boost,
});

const PACKS = [
  { name: "Spark", impressions: "5,000", price: 199, days: 3, gain: "+2.4× views", accent: "oklch(0.78 0.16 80)" },
  { name: "Surge", impressions: "20,000", price: 599, days: 7, gain: "+4.1× views", accent: "oklch(0.72 0.19 250)", best: true },
  { name: "Skyrocket", impressions: "80,000", price: 1899, days: 14, gain: "+7.2× views", accent: "oklch(0.66 0.24 295)" },
];

function Boost() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Boost marketplace"
        title="Be seen first."
        description="Promote your gig, profile, or project to the top of every relevant feed. Pay only when it matters."
        actions={<PrimaryButton><Rocket className="h-3.5 w-3.5" /> Create boost</PrimaryButton>}
      />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Active boosts" value="2" sub="₹798 spent" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Impressions (30d)" value="48,200" sub="+312% organic" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Click-through" value="6.2%" sub="2.4× category avg" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Attributed orders" value="11" sub="₹38k revenue" accent="oklch(0.78 0.16 80)" />
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {PACKS.map(p => (
            <Card key={p.name} className={`relative ${p.best ? "ring-1 ring-electric/40 !border-electric/40" : ""}`}>
              {p.best && <div className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-electric px-2.5 py-1 text-[10px] font-semibold text-background">Best value</div>}
              <div className="h-10 w-10 rounded-xl grid place-items-center" style={{ background: p.accent, color: "oklch(0.15 0.02 265)" }}><Rocket className="h-5 w-5" /></div>
              <div className="mt-4 text-2xl font-semibold">{p.name}</div>
              <div className="text-sm text-muted-foreground">{p.impressions} guaranteed impressions</div>
              <div className="mt-4 text-3xl font-semibold tracking-tight">₹{p.price}</div>
              <div className="text-xs text-muted-foreground">{p.days} days · {p.gain}</div>
              <PrimaryButton className="w-full mt-5">Boost now</PrimaryButton>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {[
            { icon: Eye, t: "Where boosts appear", d: "Top of search, category pages, recommendations, and 'Featured' feeds." },
            { icon: Target, t: "Targeting", d: "Pick campus, skill, budget range or buyer history — auto-optimized for clicks." },
            { icon: TrendingUp, t: "Live analytics", d: "Real-time impressions, CTR, attributed revenue, and ROAS dashboard." },
          ].map((c, i) => {
            const Icon = c.icon;
            return (
              <Card key={i}>
                <div className="h-9 w-9 rounded-lg bg-electric/15 text-electric grid place-items-center"><Icon className="h-4 w-4" /></div>
                <div className="mt-3 text-sm font-semibold">{c.t}</div>
                <div className="text-xs text-muted-foreground mt-1">{c.d}</div>
              </Card>
            );
          })}
        </div>

        <Card>
          <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Active boosts</h3><Pill tone="info">Live</Pill></div>
          <div className="mt-4 space-y-2">
            {[
              { t: "Pixel-perfect landing pages", type: "Gig", spent: 480, imp: 18200, ctr: "6.8%" },
              { t: "Your profile", type: "Profile", spent: 318, imp: 9400, ctr: "5.4%" },
            ].map((b, i) => (
              <div key={i} className="grid grid-cols-[2fr_100px_100px_120px_100px] items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-4 py-3 text-sm">
                <div><div className="font-medium truncate">{b.t}</div><div className="text-xs text-muted-foreground">{b.type}</div></div>
                <div className="text-muted-foreground text-xs">₹{b.spent} spent</div>
                <div className="text-xs">{b.imp.toLocaleString()} imp</div>
                <div className="text-xs">CTR {b.ctr}</div>
                <GhostButton className="!py-1 !px-2 text-xs">Manage</GhostButton>
              </div>
            ))}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
