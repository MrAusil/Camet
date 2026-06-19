import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Upload, MessageSquare, Scale, Clock, ShieldAlert, FileText } from "lucide-react";

export const Route = createFileRoute("/disputes")({
  head: () => ({ meta: [{ title: "Dispute Center — Camet" }] }),
  component: Disputes,
});

const TIMELINE = [
  { t: "Jun 14 · 09:12", title: "Dispute opened", actor: "Client", desc: "Requested mediation citing incomplete deliverables." },
  { t: "Jun 14 · 11:40", title: "Freelancer responded", actor: "You", desc: "Submitted screenshots and version history of all 7 deliverables." },
  { t: "Jun 14 · 14:05", title: "Evidence acknowledged", actor: "Camet Trust", desc: "Case assigned to mediator Priya N. SLA: 48h." },
  { t: "Jun 15 · 10:30", title: "Mediator clarification", actor: "Camet Trust", desc: "Requested original Figma source — uploaded ✓." },
  { t: "Pending", title: "Decision", actor: "Camet Trust", desc: "Final ruling expected within 24h.", pending: true },
];

function Disputes() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Trust & safety"
        title="Dispute Center"
        description="Calm, fair, and transparent. Every dispute is reviewed by a human mediator with a published rulebook."
        actions={<PrimaryButton><ShieldAlert className="h-3.5 w-3.5" /> Open a new case</PrimaryButton>}
      />
      <Section className="!py-12 grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Case #D-2104 · Order o-1037</div>
                <h3 className="text-lg font-semibold mt-1">iOS onboarding screens — Hop</h3>
              </div>
              <Pill tone="warning"><Clock className="h-3 w-3" /> Mediation</Pill>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg border border-soft bg-white/[0.03] p-3"><div className="text-[11px] text-muted-foreground uppercase">Amount</div><div className="font-semibold mt-1">₹9,500</div></div>
              <div className="rounded-lg border border-soft bg-white/[0.03] p-3"><div className="text-[11px] text-muted-foreground uppercase">Opened</div><div className="font-semibold mt-1">2 days ago</div></div>
              <div className="rounded-lg border border-soft bg-white/[0.03] p-3"><div className="text-[11px] text-muted-foreground uppercase">SLA</div><div className="font-semibold mt-1">24h left</div></div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold">Timeline</h3>
            <div className="mt-5 relative">
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-soft" />
              {TIMELINE.map((e) => (
                <div key={e.t} className="relative pl-7 pb-5 last:pb-0">
                  <div className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 ${e.pending ? "border-warning bg-background" : "border-electric bg-electric/40"}`} />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">{e.t} · {e.actor}</div>
                  <div className="text-sm font-medium mt-0.5">{e.title}</div>
                  <div className="text-sm text-muted-foreground mt-1">{e.desc}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-semibold flex items-center gap-2"><Scale className="h-4 w-4 text-electric" /> Your explanation</h3>
            <textarea
              defaultValue="All 7 deliverables match the original brief. Client requested 2 additional screens after delivery which fall outside scope — happy to deliver as an addon."
              className="mt-3 w-full min-h-[120px] rounded-lg border border-soft bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-electric/50"
            />
            <div className="mt-3 flex items-center justify-between">
              <GhostButton><Upload className="h-3.5 w-3.5" /> Upload evidence</GhostButton>
              <PrimaryButton>Submit to mediator</PrimaryButton>
            </div>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <h4 className="text-sm font-semibold">Evidence uploaded</h4>
            <div className="mt-3 space-y-2">
              {["Brief-v3.pdf", "Figma-history.png", "Delivery-thread.eml", "v7-source.zip"].map(f => (
                <div key={f} className="flex items-center gap-2 rounded-md border border-soft bg-white/[0.03] px-3 py-2 text-xs">
                  <FileText className="h-3.5 w-3.5 text-electric" /> {f}
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h4 className="text-sm font-semibold flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Mediator</h4>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-electric to-violet-accent" />
              <div><div className="text-sm font-medium">Priya N.</div><div className="text-xs text-muted-foreground">Trust & Safety · Camet</div></div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Specializes in design & dev scope disputes. 482 cases resolved · 4.9 fairness rating.</p>
          </Card>
          <Card>
            <h4 className="text-sm font-semibold">Decision history</h4>
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center justify-between"><span>Closed Apr — favored freelancer</span><Pill tone="success">Won</Pill></div>
              <div className="flex items-center justify-between"><span>Closed Feb — partial refund</span><Pill tone="warning">Split</Pill></div>
            </div>
          </Card>
        </aside>
      </Section>
    </SiteShell>
  );
}
