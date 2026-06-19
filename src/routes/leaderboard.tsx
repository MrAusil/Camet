import { createFileRoute } from "@tanstack/react-router";
import { Trophy, TrendingUp, Crown } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, Card } from "@/components/site/Primitives";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Campus Leaderboard — Camet" },
      { name: "description", content: "The top earners, designers, developers and writers on Camet." },
    ],
  }),
  component: LeaderboardPage,
});

const tabs = ["Top Earners", "Top Designers", "Top Developers", "Top Writers"];
const leaders = [
  { rank: 1, name: "Aarav Kapoor", college: "IIT Bombay", score: "$24,180", delta: "+12%", color: "oklch(0.82 0.17 80)" },
  { rank: 2, name: "Ava Thompson", college: "RISD", score: "$21,950", delta: "+9%", color: "oklch(0.7 0.04 250)" },
  { rank: 3, name: "Leo Hofer", college: "ETH Zürich", score: "$19,420", delta: "+18%", color: "oklch(0.6 0.18 25)" },
  { rank: 4, name: "Sara Martín", college: "Stanford", score: "$17,810", delta: "+6%", color: "oklch(0.5 0.04 260)" },
  { rank: 5, name: "Diego Pereira", college: "NYU", score: "$16,200", delta: "+22%", color: "oklch(0.5 0.04 260)" },
  { rank: 6, name: "Priya Rao", college: "BITS Pilani", score: "$14,950", delta: "+3%", color: "oklch(0.5 0.04 260)" },
  { rank: 7, name: "Mei Lin", college: "UCLA", score: "$13,710", delta: "+8%", color: "oklch(0.5 0.04 260)" },
  { rank: 8, name: "Noah Wright", college: "Cambridge", score: "$12,640", delta: "+5%", color: "oklch(0.5 0.04 260)" },
];

function LeaderboardPage() {
  const podium = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  return (
    <SiteShell>
      <Section className="pt-16 pb-10">
        <EyebrowChip>Campus leaderboard · Season 02</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-6xl font-semibold tracking-tight text-gradient leading-[1.05]">
          The best builders <br /><span className="text-gradient-brand">on campus.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          Live rankings updated every hour. Climb the board, earn rare badges, unlock startup invites.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((t, i) => (
            <button key={t} className={`rounded-full border border-soft px-3.5 py-1.5 text-xs ${i===0 ? "bg-white/[0.08] text-foreground" : "bg-surface/60 text-muted-foreground hover:text-foreground"}`}>{t}</button>
          ))}
        </div>
      </Section>

      <Section className="py-6">
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {podium.map((p, i) => (
            <Card key={p.rank} className={i === 0 ? "md:order-2" : i === 1 ? "md:order-1" : "md:order-3"}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {i===0 ? <Crown className="h-4 w-4 text-warning" /> : <Trophy className="h-4 w-4" />}
                  Rank #{p.rank}
                </div>
                <span className="text-[11px] text-success flex items-center gap-1"><TrendingUp className="h-3 w-3"/>{p.delta}</span>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl border border-white/10" style={{ background: `linear-gradient(135deg, ${p.color}, oklch(0.2 0.02 265))` }} />
                <div>
                  <div className="text-base font-semibold">{p.name}</div>
                  <div className="text-[11px] text-muted-foreground">{p.college}</div>
                </div>
              </div>
              <div className="mt-5 text-2xl font-semibold tracking-tight text-gradient-brand">{p.score}</div>
              <div className="text-[11px] text-muted-foreground">Total earned · Season 02</div>
            </Card>
          ))}
        </div>

        <div className="rounded-2xl border border-soft bg-surface/60 overflow-hidden">
          <div className="grid grid-cols-12 px-5 py-3 border-b border-soft text-[11px] uppercase tracking-widest text-muted-foreground">
            <div className="col-span-1">#</div>
            <div className="col-span-6">Builder</div>
            <div className="col-span-3">College</div>
            <div className="col-span-2 text-right">Earned</div>
          </div>
          {rest.map((p) => (
            <div key={p.rank} className="grid grid-cols-12 items-center px-5 py-4 border-b border-soft last:border-0 hover:bg-white/[0.025] transition">
              <div className="col-span-1 text-sm text-muted-foreground">{p.rank}</div>
              <div className="col-span-6 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg" style={{ background: `linear-gradient(135deg, ${p.color}, oklch(0.2 0.02 265))` }} />
                <div className="text-sm font-medium">{p.name}</div>
              </div>
              <div className="col-span-3 text-sm text-muted-foreground">{p.college}</div>
              <div className="col-span-2 text-right text-sm font-semibold">{p.score}</div>
            </div>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
