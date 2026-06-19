import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Plus, Search, Calendar, Star } from "lucide-react";

export const Route = createFileRoute("/recruit")({
  head: () => ({ meta: [{ title: "Recruit — Camet" }] }),
  component: Recruit,
});

const STAGES = ["Applied", "Screening", "Interview", "Offer", "Hired"] as const;
const CANDIDATES: { id: string; name: string; campus: string; role: string; stage: typeof STAGES[number]; score: number; color: string }[] = [
  { id: "x1", name: "Ananya Iyer", campus: "IIT Delhi", role: "Founding Engineer", stage: "Interview", score: 92, color: "oklch(0.66 0.24 295)" },
  { id: "x2", name: "Karan Bhatia", campus: "BITS Pilani", role: "Founding Engineer", stage: "Screening", score: 88, color: "oklch(0.72 0.19 250)" },
  { id: "x3", name: "Sneha R.", campus: "NIT Trichy", role: "Growth Lead", stage: "Applied", score: 81, color: "oklch(0.78 0.16 80)" },
  { id: "x4", name: "Priya N.", campus: "IIIT Hyd.", role: "Founding Engineer", stage: "Offer", score: 95, color: "oklch(0.7 0.18 160)" },
  { id: "x5", name: "Leo H.", campus: "DTU", role: "UI Designer", stage: "Interview", score: 90, color: "oklch(0.68 0.22 320)" },
  { id: "x6", name: "Mei L.", campus: "IISc", role: "Growth Lead", stage: "Hired", score: 96, color: "oklch(0.62 0.21 25)" },
];

function Recruit() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Founder ATS"
        title="Hire your founding team."
        description="Post roles, run pipelines, take interviews — the only ATS built specifically for student startups."
        actions={<PrimaryButton><Plus className="h-3.5 w-3.5" /> Post a role</PrimaryButton>}
      />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Open roles" value="3" sub="2 engineering · 1 design" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Active candidates" value="62" sub="all stages" accent="oklch(0.66 0.24 295)" />
          <StatTile label="Interviews this week" value="9" accent="oklch(0.78 0.16 80)" />
          <StatTile label="Time-to-hire" value="11d" sub="median" accent="oklch(0.7 0.18 160)" />
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input placeholder="Search candidates, skills, campuses…" className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-soft bg-white/[0.03] text-sm outline-none focus:border-electric/50" />
          </div>
          <GhostButton>Filters</GhostButton>
          <GhostButton>Boolean search</GhostButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 overflow-x-auto">
          {STAGES.map(stage => {
            const items = CANDIDATES.filter(c => c.stage === stage);
            return (
              <div key={stage} className="min-w-[240px]">
                <div className="flex items-center justify-between px-1 mb-2"><div className="text-sm font-medium">{stage}</div><div className="text-[11px] text-muted-foreground">{items.length}</div></div>
                <div className="space-y-2">
                  {items.map(c => (
                    <Card key={c.id} className="!p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-full grid place-items-center text-xs font-semibold text-white" style={{ background: c.color }}>{c.name.split(" ").map(n => n[0]).join("")}</div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">{c.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{c.campus}</div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">{c.role}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <Pill tone={c.score > 90 ? "success" : "info"}><Star className="h-3 w-3" /> {c.score}</Pill>
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <Card>
          <h3 className="text-lg font-semibold">Open roles</h3>
          <div className="mt-4 space-y-3">
            {[
              { r: "Founding Frontend Engineer", t: "Equity + ₹40k stipend", apps: 28 },
              { r: "Growth Lead (Campus)", t: "₹25k stipend", apps: 14 },
              { r: "UI Designer (contract)", t: "Paid · 3 weeks", apps: 20 },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                <div><div className="text-sm font-medium">{r.r}</div><div className="text-xs text-muted-foreground">{r.t}</div></div>
                <div className="text-sm">{r.apps} applicants</div>
                <GhostButton>Manage</GhostButton>
              </div>
            ))}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
