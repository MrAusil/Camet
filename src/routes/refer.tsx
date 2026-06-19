import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Copy, Gift, TrendingUp, Users, Award, Share2 } from "lucide-react";

export const Route = createFileRoute("/refer")({
  head: () => ({ meta: [{ title: "Refer & Earn — Camet" }] }),
  component: Refer,
});

const LEADERBOARD = [
  { rank: 1, name: "Sneha R.", campus: "NIT Trichy", invites: 184, earned: "₹28,400" },
  { rank: 2, name: "Aarav K.", campus: "IIT Bombay", invites: 142, earned: "₹21,800" },
  { rank: 3, name: "Karan B.", campus: "BITS Pilani", invites: 118, earned: "₹17,200" },
  { rank: 4, name: "Priya N.", campus: "IIIT Hyderabad", invites: 96, earned: "₹14,600" },
  { rank: 5, name: "Leo H.", campus: "DTU", invites: 84, earned: "₹12,100" },
];

function Refer() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Growth"
        title="Refer your campus. Earn together."
        description="Every signup that uses your code earns you XP, credits, and visibility boosts — for life."
      />
      <Section className="!py-12 grid lg:grid-cols-[1.2fr_1fr] gap-8">
        <div className="space-y-6">
          <Card>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Your code</div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 rounded-xl border border-electric/40 bg-electric/5 px-5 py-4 font-mono text-2xl tracking-widest">RAHUL-CAMET</div>
              <PrimaryButton><Copy className="h-3.5 w-3.5" /> Copy</PrimaryButton>
              <GhostButton><Share2 className="h-3.5 w-3.5" /> Share</GhostButton>
            </div>
            <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatTile label="Invites sent" value="42" sub="last 30d" />
              <StatTile label="Conversions" value="18" sub="43% rate" accent="oklch(0.7 0.18 160)" />
              <StatTile label="XP earned" value="3,600" sub="+900 this week" accent="oklch(0.72 0.19 250)" />
              <StatTile label="Credits earned" value="₹4,200" sub="payout ready" accent="oklch(0.78 0.16 80)" />
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold">Rewards ladder</h3>
            <div className="mt-5 grid md:grid-cols-2 gap-3">
              {[
                { icon: Gift, t: "5 invites", r: "+500 XP · Founder badge" },
                { icon: TrendingUp, t: "15 invites", r: "Profile boost · 7 days" },
                { icon: Users, t: "30 invites", r: "₹2,500 credit" },
                { icon: Award, t: "100 invites", r: "Campus Ambassador status" },
              ].map(r => {
                const Icon = r.icon;
                return (
                  <div key={r.t} className="flex items-center gap-3 rounded-xl border border-soft bg-white/[0.03] p-4">
                    <div className="h-10 w-10 rounded-lg bg-electric/15 text-electric grid place-items-center"><Icon className="h-4 w-4" /></div>
                    <div><div className="text-sm font-medium">{r.t}</div><div className="text-xs text-muted-foreground">{r.r}</div></div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold">Recent invites</h3>
            <div className="mt-4 space-y-2">
              {[
                { name: "Ria S.", campus: "BHU", status: "Signed up", reward: "+200 XP" },
                { name: "Ishan G.", campus: "IIT D", status: "First gig posted", reward: "+500 XP" },
                { name: "Tara K.", campus: "DTU", status: "First earnings", reward: "₹250 credit" },
                { name: "Vivek P.", campus: "NIT T", status: "Pending", reward: "—" },
              ].map((i, k) => (
                <div key={k} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                  <div><div className="text-sm font-medium">{i.name}</div><div className="text-xs text-muted-foreground">{i.campus}</div></div>
                  <Pill tone={i.status === "Pending" ? "default" : "success"}>{i.status}</Pill>
                  <div className="text-sm font-medium w-24 text-right">{i.reward}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside>
          <Card>
            <h3 className="text-lg font-semibold">Referral leaderboard</h3>
            <div className="text-xs text-muted-foreground">This month · across all campuses</div>
            <div className="mt-5 space-y-2">
              {LEADERBOARD.map(p => (
                <div key={p.rank} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                  <div className={`h-8 w-8 rounded-full grid place-items-center text-sm font-semibold ${p.rank <= 3 ? "bg-gradient-to-br from-warning to-violet-accent text-background" : "bg-white/[0.06] text-muted-foreground"}`}>{p.rank}</div>
                  <div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{p.name}</div><div className="text-xs text-muted-foreground">{p.campus}</div></div>
                  <div className="text-right"><div className="text-sm font-semibold">{p.invites}</div><div className="text-xs text-muted-foreground">{p.earned}</div></div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </Section>
    </SiteShell>
  );
}
