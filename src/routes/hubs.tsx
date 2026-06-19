import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile } from "@/components/site/PageHeader";
import { Card, Section } from "@/components/site/Primitives";
import { HUBS } from "@/lib/market-data";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/hubs")({
  head: () => ({ meta: [{ title: "Campus Hubs — Camet" }] }),
  component: HubsList,
});

function HubsList() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Campus hubs" title="One hub per campus." description="Every great university gets its own micro-economy on Camet — leaderboards, projects, events, startups." />
      <Section className="!py-12 space-y-6">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Active campuses" value={String(HUBS.length)} sub="onboarded" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Students" value="—" sub="awaiting data" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Projects shipped" value="—" sub="awaiting data" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Student earnings" value="—" sub="awaiting data" accent="oklch(0.78 0.16 80)" />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {HUBS.map(h => (
            <Link key={h.slug} to="/hubs/$slug" params={{ slug: h.slug }}>
              <Card className="!p-0 overflow-hidden hover-lift">
                <div className="relative aspect-[16/8]" style={{ background: `linear-gradient(135deg, ${h.color}, oklch(0.18 0.02 265))` }}>
                  <div className="absolute inset-0 bg-dotgrid opacity-30" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <div className="text-xs text-white/70">Hub</div>
                      <div className="text-2xl font-semibold text-white tracking-tight">{h.name}</div>
                    </div>
                    <div className="font-mono text-xs text-white/80">{h.short}</div>
                  </div>
                </div>
                <div className="p-4 grid grid-cols-3 gap-3 text-sm">
                  <div><div className="text-[11px] uppercase text-muted-foreground">Students</div><div className="font-semibold">{h.students ?? "—"}</div></div>
                  <div><div className="text-[11px] uppercase text-muted-foreground">Gigs</div><div className="font-semibold">{h.gigs ?? "—"}</div></div>
                  <div><div className="text-[11px] uppercase text-muted-foreground">Earned</div><div className="font-semibold">{h.earnings ?? "—"}</div></div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between text-xs text-electric">Visit hub <ArrowRight className="h-3.5 w-3.5" /></div>
              </Card>
            </Link>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
