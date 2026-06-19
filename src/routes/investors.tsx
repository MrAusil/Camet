import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { SUCCESS_STORIES } from "@/lib/market-data";
import { ArrowRight, Download } from "lucide-react";

export const Route = createFileRoute("/investors")({
  head: () => ({ meta: [{ title: "Investors — Camet" }] }),
  component: Investors,
});

function Investors() {
  return (
    <SiteShell>
      <div className="relative border-b border-soft overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-70" style={{ background: "radial-gradient(70% 80% at 30% 0%, oklch(0.72 0.19 250 / 0.35), transparent 60%), radial-gradient(50% 60% at 80% 20%, oklch(0.66 0.24 295 / 0.28), transparent 60%)" }} />
        <div className="absolute inset-0 -z-10 bg-dotgrid opacity-20" />
        <div className="mx-auto max-w-6xl px-5 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-electric animate-pulse-glow" /> Investor relations</div>
          <h1 className="mt-5 text-4xl md:text-7xl font-semibold tracking-tight text-gradient leading-[1.02]">The operating system<br/>for campus talent.</h1>
          <p className="mt-6 text-base md:text-xl text-muted-foreground max-w-2xl mx-auto">Camet is the marketplace, network, and economic engine for the next 50 million students entering the workforce.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <PrimaryButton>Request a meeting <ArrowRight className="h-3.5 w-3.5" /></PrimaryButton>
            <GhostButton><Download className="h-3.5 w-3.5" /> Investor memo (PDF)</GhostButton>
          </div>
        </div>
      </div>

      <Section className="!py-16 space-y-12">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="GMV run-rate" value="₹14 Cr" sub="annualized" accent="oklch(0.72 0.19 250)" />
          <StatTile label="MoM growth" value="38%" sub="last 6 months" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Verified students" value="42k" sub="across 48 campuses" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Net take" value="3.8%" sub="of GMV" accent="oklch(0.78 0.16 80)" />
        </div>

        <Card>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gradient">Why Camet, why now</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-4">
            {[
              { t: "50M addressable", d: "Indian undergrads + new economy creators entering a freelance-first workforce." },
              { t: "Network effects", d: "Per-campus density compounds: every new student improves liquidity for every other." },
              { t: "Operating system", d: "We own identity, payments, reputation and trust — not just listings." },
              { t: "Premium take rate", d: "Boosts, plans, escrow float and recruiting unlock multi-product monetization." },
              { t: "Brand moat", d: "Verified-student identity creates a marketplace impossible to fake or scrape." },
              { t: "Founder DNA", d: "Built by founders who shipped student-startups across IIT-B, BITS and YC." },
            ].map((c, i) => (
              <div key={i} className="rounded-xl border border-soft bg-white/[0.03] p-5">
                <div className="text-sm font-semibold">{c.t}</div>
                <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{c.d}</div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          {SUCCESS_STORIES.map(s => (
            <Card key={s.handle}>
              <div className="h-12 w-12 rounded-2xl" style={{ background: `linear-gradient(135deg, ${s.color}, oklch(0.18 0.02 265))` }} />
              <div className="mt-4 text-lg font-semibold">{s.name}</div>
              <div className="text-xs text-muted-foreground">{s.campus}</div>
              <div className="mt-4 text-2xl font-semibold tracking-tight" style={{ color: s.color }}>{s.earned}</div>
              <div className="text-xs text-muted-foreground">{s.year}</div>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">"{s.quote}"</p>
            </Card>
          ))}
        </div>

        <Card className="text-center">
          <h2 className="text-2xl md:text-4xl font-semibold tracking-tight text-gradient">Backed by builders.<br/>Building for builders.</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">If you invest in marketplace, education, or India's youth economy — let's talk.</p>
          <div className="mt-6"><PrimaryButton>Reach out</PrimaryButton></div>
        </Card>
      </Section>
    </SiteShell>
  );
}
