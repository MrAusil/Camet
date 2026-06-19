import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile } from "@/components/site/PageHeader";
import { Card, GhostButton, Section } from "@/components/site/Primitives";
import { HUBS } from "@/lib/market-data";
import { Globe, Network as NetIcon } from "lucide-react";

export const Route = createFileRoute("/network")({
  head: () => ({ meta: [{ title: "Campus Network — Camet" }] }),
  component: NetworkMap,
});

function NetworkMap() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Multi-campus network"
        title="A live map of student talent across India."
        description="Switch campuses, hire across borders, expand your network — every node is a real student shipping real projects."
        actions={<><GhostButton><Globe className="h-3.5 w-3.5" /> Browse all campuses</GhostButton></>}
      />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Campuses" value="48" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Cross-campus hires" value="1,284" sub="this year" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Active nodes" value="42,180" sub="live now" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Network value" value="₹4.2 Cr" sub="moved" accent="oklch(0.78 0.16 80)" />
        </div>

        <Card className="!p-0 overflow-hidden">
          <div className="relative h-[440px]" style={{ background: "radial-gradient(60% 80% at 50% 50%, oklch(0.2 0.04 265), oklch(0.12 0.02 265))" }}>
            <div className="absolute inset-0 bg-dotgrid opacity-30" />
            <svg className="absolute inset-0 w-full h-full">
              {HUBS.map((a, i) =>
                HUBS.slice(i + 1).map((b, j) => {
                  const x1 = 8 + ((i * 11) % 80);
                  const y1 = 18 + ((i * 17) % 60);
                  const x2 = 12 + (((i + j + 1) * 13) % 78);
                  const y2 = 22 + (((i + j + 1) * 19) % 58);
                  return (
                    <line
                      key={`${a.slug}-${b.slug}`}
                      x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`}
                      stroke="url(#g)" strokeWidth={0.6} opacity={0.35}
                    />
                  );
                })
              )}
              <defs>
                <linearGradient id="g">
                  <stop offset="0%" stopColor="oklch(0.72 0.19 250)" />
                  <stop offset="100%" stopColor="oklch(0.66 0.24 295)" />
                </linearGradient>
              </defs>
            </svg>
            {HUBS.map((h, i) => {
              const left = 8 + ((i * 11) % 80);
              const top = 18 + ((i * 17) % 60);
              return (
                <Link key={h.slug} to="/hubs/$slug" params={{ slug: h.slug }} className="absolute group" style={{ left: `${left}%`, top: `${top}%` }}>
                  <div className="h-3 w-3 rounded-full ring-4 ring-white/0 group-hover:ring-white/10 transition" style={{ background: h.color, boxShadow: `0 0 20px ${h.color}` }} />
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs text-white/80 opacity-0 group-hover:opacity-100 transition">{h.name}</div>
                </Link>
              );
            })}

            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-white/60"><NetIcon className="h-3.5 w-3.5" /> Live network · 42,180 nodes</div>
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-3">
          {HUBS.slice(0, 6).map(h => (
            <Link key={h.slug} to="/hubs/$slug" params={{ slug: h.slug }}>
              <Card className="!p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl" style={{ background: `linear-gradient(135deg, ${h.color}, oklch(0.2 0.02 265))` }} />
                <div className="flex-1"><div className="text-sm font-medium">{h.name}</div><div className="text-xs text-muted-foreground">{h.students} students · {h.earnings} earned</div></div>
              </Card>
            </Link>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
