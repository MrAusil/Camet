import { createFileRoute, notFound } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, GhostButton, Section } from "@/components/site/Primitives";
import { HUBS } from "@/lib/market-data";
import { Users, Trophy, Calendar, Briefcase, MessageSquare, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/hubs/$slug")({
  loader: ({ params }) => {
    const hub = HUBS.find(h => h.slug === params.slug);
    if (!hub) throw notFound();
    return { hub };
  },
  notFoundComponent: () => <SiteShell><div className="mx-auto max-w-3xl px-5 py-32 text-center"><h1 className="text-3xl font-semibold">Hub not found</h1></div></SiteShell>,
  component: HubDetail,
});

const TABS = [
  { key: "feed", label: "Feed", icon: MessageSquare },
  { key: "leaderboard", label: "Leaderboard", icon: Trophy },
  { key: "talent", label: "Talent", icon: Users },
  { key: "projects", label: "Projects", icon: Briefcase },
  { key: "events", label: "Events", icon: Calendar },
];

function HubDetail() {
  const { hub } = Route.useLoaderData();
  return (
    <SiteShell>
      <div className="relative border-b border-soft">
        <div className="absolute inset-0 -z-10 opacity-80" style={{ background: `radial-gradient(60% 80% at 15% 0%, ${hub.color}, transparent 60%)` }} />
        <div className="absolute inset-0 -z-10 bg-dotgrid opacity-20" />
        <div className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Pill tone="info">Campus Hub</Pill> <span>·</span> <span>{hub.short}</span></div>
          <h1 className="mt-4 text-4xl md:text-6xl font-semibold tracking-tight text-gradient">{hub.name} Hub</h1>
          <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl">The micro-economy for {hub.name} students — projects, freelancers, startups, events, all under one roof.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <GhostButton>Join hub</GhostButton>
            <GhostButton>Invite a peer</GhostButton>
          </div>
        </div>
      </div>

      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Active students" value={String(hub.students)} accent={hub.color} />
          <StatTile label="Gigs published" value={String(hub.gigs)} accent="oklch(0.72 0.19 250)" />
          <StatTile label="Earnings (12m)" value={hub.earnings} accent="oklch(0.7 0.18 160)" />
          <StatTile label="Startups" value="14" sub="3 raised seed" accent="oklch(0.78 0.16 80)" />
        </div>

        <div className="flex flex-wrap gap-2 border-b border-soft pb-3">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            return (
              <button key={t.key} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition ${i === 0 ? "bg-foreground text-background" : "border border-soft text-muted-foreground hover:text-foreground"}`}>
                <Icon className="h-3 w-3" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <div className="space-y-3">
            {[
              { who: "Aarav K.", t: "shipped Looma's new landing for ₹38,500", time: "1h" },
              { who: "Tech Fest BITS", t: "announced ₹3L hackathon — 48h", time: "3h", tag: "Featured" },
              { who: "Priya N.", t: "is now a Top Rated freelancer", time: "5h" },
              { who: "Polaris Labs", t: "raised $120k pre-seed", time: "1d" },
              { who: "Hub Mods", t: "monthly meetup confirmed — Jun 22", time: "2d" },
            ].map((p, i) => (
              <Card key={i} className="!p-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-electric to-violet-accent" />
                  <div className="flex-1"><div className="text-sm"><span className="font-medium">{p.who}</span> <span className="text-muted-foreground">{p.t}</span></div><div className="text-xs text-muted-foreground">{p.time} ago · {hub.short}</div></div>
                  {p.tag && <Pill tone="warning">{p.tag}</Pill>}
                </div>
              </Card>
            ))}
          </div>

          <aside className="space-y-4">
            <Card>
              <h3 className="text-sm font-semibold flex items-center gap-2"><Trophy className="h-4 w-4 text-warning" /> Top earners this month</h3>
              <div className="mt-3 space-y-2">
                {["Aarav K. · ₹84k", "Sneha R. · ₹71k", "Karan B. · ₹62k", "Priya N. · ₹54k"].map((p, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <div className="h-6 w-6 rounded-full grid place-items-center text-[11px] font-semibold bg-white/[0.06]">{i + 1}</div>
                    <div>{p}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-success" /> Hub stats</h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-md border border-soft bg-white/[0.03] p-3"><div className="text-[10px] uppercase text-muted-foreground">Avg order</div><div className="font-semibold mt-1">₹6.4k</div></div>
                <div className="rounded-md border border-soft bg-white/[0.03] p-3"><div className="text-[10px] uppercase text-muted-foreground">Repeat rate</div><div className="font-semibold mt-1">42%</div></div>
                <div className="rounded-md border border-soft bg-white/[0.03] p-3"><div className="text-[10px] uppercase text-muted-foreground">5★ rate</div><div className="font-semibold mt-1">94%</div></div>
                <div className="rounded-md border border-soft bg-white/[0.03] p-3"><div className="text-[10px] uppercase text-muted-foreground">Disputes</div><div className="font-semibold mt-1">0.8%</div></div>
              </div>
            </Card>
          </aside>
        </div>
      </Section>
    </SiteShell>
  );
}
