import { createFileRoute } from "@tanstack/react-router";
import { Rocket, Users, Zap } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, Card, GhostButton } from "@/components/site/Primitives";

export const Route = createFileRoute("/startups")({
  head: () => ({
    meta: [
      { title: "Startup Projects — Camet" },
      { name: "description", content: "Join early-stage student startups, research projects, and hackathon teams." },
    ],
  }),
  component: StartupsPage,
});

const projects = [
  { name: "Helix", stage: "Pre-seed", team: 4, raised: "$120K", desc: "AI copilot for biology labs. Looking for ML + frontend engineers.", skills: ["React","Python","ML"], color: "oklch(0.55 0.18 250)" },
  { name: "Northwind", stage: "Seed", team: 9, raised: "$2.4M", desc: "Spatial fitness app for the Vision Pro era.", skills: ["Swift","3D","Design"], color: "oklch(0.6 0.22 295)" },
  { name: "Studyloop", stage: "Idea", team: 2, raised: "—", desc: "Spaced repetition for engineering students. Hiring a co-founder.", skills: ["Next.js","Marketing"], color: "oklch(0.65 0.17 160)" },
  { name: "Orbital", stage: "Series A", team: 22, raised: "$12M", desc: "Satellite analytics for climate teams. Backend + DevOps roles open.", skills: ["Go","K8s"], color: "oklch(0.7 0.18 80)" },
  { name: "Inkwell", stage: "Pre-seed", team: 3, raised: "$60K", desc: "Notion for journalism — collaborative reporting tool.", skills: ["TypeScript","CRDT"], color: "oklch(0.6 0.22 320)" },
  { name: "Cascade", stage: "Seed", team: 6, raised: "$1.1M", desc: "Open-source workflow engine for data teams.", skills: ["Rust","Postgres"], color: "oklch(0.55 0.2 25)" },
];

function StartupsPage() {
  return (
    <SiteShell>
      <Section className="pt-16 pb-10">
        <EyebrowChip>Startup projects · Camet exclusive</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-6xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Build the next big thing — <br /><span className="text-gradient-brand">before graduation.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          Apply to early-stage student startups, research labs, and hackathon teams across the Camet network.
        </p>
      </Section>

      <Section className="py-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <Card key={p.name}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl border border-white/10" style={{ background: `linear-gradient(135deg, ${p.color}, oklch(0.2 0.02 265))` }} />
                  <div>
                    <div className="text-base font-semibold">{p.name}</div>
                    <div className="text-[11px] text-muted-foreground">{p.stage} · {p.raised}</div>
                  </div>
                </div>
                <Rocket className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.skills.map((s) => (
                  <span key={s} className="rounded-md border border-soft bg-white/[0.04] px-2 py-0.5 text-[11px] text-muted-foreground">{s}</span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3"/> {p.team} teammates</div>
                <button className="rounded-lg bg-foreground text-background text-xs font-medium px-3 py-1.5 inline-flex items-center gap-1">
                  Apply <Zap className="h-3 w-3"/>
                </button>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-12 text-center">
          <GhostButton>Load more projects</GhostButton>
        </div>
      </Section>
    </SiteShell>
  );
}
