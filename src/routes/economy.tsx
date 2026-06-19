import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile } from "@/components/site/PageHeader";
import { Card, Section } from "@/components/site/Primitives";
import { HUBS } from "@/lib/market-data";

export const Route = createFileRoute("/economy")({
  head: () => ({ meta: [{ title: "Campus Economy — Camet" }] }),
  component: Economy,
});

function bar(values: number[]) {
  const max = Math.max(...values);
  return values.map(v => (v / max) * 100);
}

function Economy() {
  const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  const gmv = [12, 18, 24, 32, 38, 44, 52, 61, 74, 82, 96, 118];
  const heights = bar(gmv);

  return (
    <SiteShell>
      <PageHeader eyebrow="Platform pulse" title="The Camet Economy" description="A live look at what the next generation of student talent is building, earning, and shipping." />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Projects completed" value="8,420" sub="all-time" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Student earnings" value="₹4.2 Cr" sub="paid out" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Active startups" value="248" sub="hiring on Camet" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Campus growth" value="+38%" sub="MoM" accent="oklch(0.78 0.16 80)" />
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Monthly GMV (₹L)</h3>
            <div className="text-xs text-muted-foreground">12 months · +880% YoY</div>
          </div>
          <div className="mt-6 flex items-end gap-2 h-48">
            {heights.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full rounded-md bg-gradient-to-t from-electric/60 to-violet-accent transition-all" style={{ height: `${h}%` }} />
                <div className="text-[10px] text-muted-foreground">{months[i]}</div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-sm font-semibold">Top skills</h3>
            <div className="mt-4 space-y-2">
              {[
                { s: "Web development", c: 2140, p: 100 },
                { s: "UI/UX design", c: 1612, p: 75 },
                { s: "Content writing", c: 1180, p: 55 },
                { s: "Video editing", c: 940, p: 44 },
                { s: "AI & automation", c: 720, p: 33 },
                { s: "Tutoring", c: 642, p: 30 },
              ].map(r => (
                <div key={r.s} className="grid grid-cols-[140px_1fr_60px] items-center gap-3 text-sm">
                  <div>{r.s}</div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${r.p}%` }} /></div>
                  <div className="text-xs text-muted-foreground text-right">{r.c}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold">Most hired categories</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { c: "Landing pages", v: "₹68L" },
                { c: "Pitch decks", v: "₹42L" },
                { c: "Brand identity", v: "₹38L" },
                { c: "App design", v: "₹31L" },
                { c: "AI copilots", v: "₹28L" },
                { c: "Video reels", v: "₹22L" },
              ].map(c => (
                <div key={c.c} className="rounded-lg border border-soft bg-white/[0.03] p-4">
                  <div className="text-xs text-muted-foreground">{c.c}</div>
                  <div className="mt-1 text-lg font-semibold">{c.v}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="text-sm font-semibold">Campus growth ranking</h3>
          <div className="mt-4 grid md:grid-cols-2 gap-2">
            {HUBS.map(h => (
              <div key={h.slug} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                <div className="h-8 w-8 rounded-lg" style={{ background: h.color }} />
                <div className="flex-1"><div className="text-sm font-medium">{h.name}</div><div className="text-xs text-muted-foreground">{h.students} students</div></div>
                <div className="text-sm font-semibold">{h.earnings}</div>
              </div>
            ))}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
