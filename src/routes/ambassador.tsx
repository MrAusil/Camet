import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Crown, Megaphone, Users, TrendingUp, Award, MapPin } from "lucide-react";

export const Route = createFileRoute("/ambassador")({
  head: () => ({ meta: [{ title: "Campus Ambassadors — Camet" }] }),
  component: Ambassador,
});

function Ambassador() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Ambassador program"
        title="Run Camet on your campus."
        description="Lead the most exciting student talent network at your college. Earn equity in growth, badges, cash bounties and unlocks money can't buy."
        actions={<PrimaryButton><Crown className="h-3.5 w-3.5" /> Apply to lead</PrimaryButton>}
      />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Students referred" value="284" sub="across IIT Delhi" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Projects generated" value="62" sub="₹14.2L moved" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Community growth" value="+38%" sub="month over month" accent="oklch(0.78 0.16 80)" />
          <StatTile label="Rank" value="#2" sub="national leaderboard" accent="oklch(0.68 0.22 320)" />
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <Card>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl grid place-items-center bg-gradient-to-br from-warning to-violet-accent text-background"><Crown className="h-6 w-6" /></div>
              <div>
                <div className="text-lg font-semibold">Lead Ambassador · IIT Delhi</div>
                <div className="text-xs text-muted-foreground">Since Aug 2024 · 9 active sub-ambassadors</div>
              </div>
              <Pill tone="success">Active</Pill>
            </div>

            <div className="mt-6">
              <div className="text-sm font-semibold mb-3">Monthly objectives</div>
              {[
                { t: "Onboard 50 freelancers", p: 76 },
                { t: "Host 1 in-campus meetup", p: 100 },
                { t: "Generate ₹3L in project value", p: 62 },
                { t: "Verify 30 student IDs", p: 90 },
              ].map(o => (
                <div key={o.t} className="mt-3">
                  <div className="flex items-center justify-between text-xs"><span>{o.t}</span><span className="text-muted-foreground">{o.p}%</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${o.p}%` }} /></div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold">Rewards & unlocks</h3>
            <div className="mt-4 space-y-3">
              {[
                { icon: Award, t: "Exclusive 'Founding Ambassador' badge", got: true },
                { icon: TrendingUp, t: "Profile boost — permanent", got: true },
                { icon: Users, t: "Direct intros to YC student-track", got: true },
                { icon: Megaphone, t: "Speaker slot at Camet Summit '26", got: false },
                { icon: Crown, t: "Equity in Camet Campus Network", got: false },
              ].map((r, i) => {
                const Icon = r.icon;
                return (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-3 py-2.5">
                    <div className={`h-9 w-9 rounded-lg grid place-items-center ${r.got ? "bg-success/15 text-success" : "bg-white/[0.05] text-muted-foreground"}`}><Icon className="h-4 w-4" /></div>
                    <div className="flex-1 text-sm">{r.t}</div>
                    {r.got ? <Pill tone="success">Unlocked</Pill> : <Pill>Locked</Pill>}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="text-lg font-semibold">Ambassador leaderboard</h3>
          <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { name: "Karan B.", campus: "BITS Pilani", score: 312, rank: 1 },
              { name: "You", campus: "IIT Delhi", score: 284, rank: 2 },
              { name: "Sneha R.", campus: "NIT Trichy", score: 261, rank: 3 },
              { name: "Priya N.", campus: "IIIT Hyd.", score: 198, rank: 4 },
              { name: "Leo H.", campus: "DTU", score: 172, rank: 5 },
              { name: "Mei L.", campus: "IISc", score: 146, rank: 6 },
            ].map(p => (
              <div key={p.name} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                <div className={`h-9 w-9 rounded-full grid place-items-center text-sm font-semibold ${p.rank <= 3 ? "bg-gradient-to-br from-warning to-violet-accent text-background" : "bg-white/[0.06]"}`}>{p.rank}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{p.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {p.campus}</div>
                </div>
                <div className="text-right"><div className="text-sm font-semibold">{p.score}</div><div className="text-[10px] text-muted-foreground uppercase">score</div></div>
              </div>
            ))}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
