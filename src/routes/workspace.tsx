import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, Pill, StatTile } from "@/components/site/PageHeader";
import { Card, GhostButton, PrimaryButton, Section } from "@/components/site/Primitives";
import { FileText, Folder, MessageSquare, CreditCard, CheckCircle2, Clock, Activity } from "lucide-react";

export const Route = createFileRoute("/workspace")({
  head: () => ({ meta: [{ title: "Client Workspace — Camet" }] }),
  component: Workspace,
});

const TABS = [
  { key: "overview", label: "Overview", icon: Activity },
  { key: "deliverables", label: "Deliverables", icon: CheckCircle2 },
  { key: "files", label: "Files", icon: Folder },
  { key: "messages", label: "Messages", icon: MessageSquare },
  { key: "invoices", label: "Invoices", icon: CreditCard },
];

function Workspace() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Project workspace"
        title="Looma · Landing redesign"
        description="A Linear-meets-Notion workspace for everything your project needs — built into the order."
        actions={<><GhostButton>Share</GhostButton><PrimaryButton>Approve milestone</PrimaryButton></>}
      />
      <Section className="!py-12 grid lg:grid-cols-[220px_1fr] gap-8">
        <aside className="lg:sticky lg:top-24 self-start space-y-1">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            return (
              <button key={t.key} className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition ${i === 0 ? "bg-white/[0.06] text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"}`}>
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
          <div className="border-t border-soft my-3" />
          <div className="px-3 py-2 text-[11px] uppercase tracking-wider text-muted-foreground">People</div>
          {["Aarav K. · Lead", "Ananya I. · Client", "Priya N. · Mediator"].map(p => (
            <div key={p} className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
              <div className="h-5 w-5 rounded-full bg-gradient-to-br from-electric to-violet-accent" /> {p}
            </div>
          ))}
        </aside>

        <div className="space-y-6">
          <div className="grid md:grid-cols-4 gap-3">
            <StatTile label="Progress" value="62%" sub="Phase 2 of 3" accent="oklch(0.72 0.19 250)" />
            <StatTile label="Days left" value="4" sub="due Jun 20" accent="oklch(0.78 0.16 80)" />
            <StatTile label="Budget" value="₹38.5k" sub="₹0 over" accent="oklch(0.7 0.18 160)" />
            <StatTile label="Files" value="24" sub="4.2 MB" accent="oklch(0.68 0.22 320)" />
          </div>

          <Card>
            <h3 className="text-sm font-semibold">Milestones</h3>
            <div className="mt-4 space-y-3">
              {[
                { title: "Discovery & wireframes", state: "Completed", date: "Jun 8" },
                { title: "Hi-fi design — desktop", state: "Completed", date: "Jun 12" },
                { title: "Hi-fi design — mobile", state: "In progress", date: "Jun 16" },
                { title: "Dev handover + Vercel deploy", state: "Upcoming", date: "Jun 20" },
              ].map(m => {
                const tone = m.state === "Completed" ? "success" : m.state === "In progress" ? "info" : "default";
                return (
                  <div key={m.title} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                    <div className={`h-2 w-2 rounded-full ${m.state === "Completed" ? "bg-success" : m.state === "In progress" ? "bg-electric animate-pulse" : "bg-muted-foreground/40"}`} />
                    <div className="flex-1 text-sm">{m.title}</div>
                    <Pill tone={tone as "success"|"info"|"default"}>{m.state}</Pill>
                    <div className="text-xs text-muted-foreground w-16 text-right">{m.date}</div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-sm font-semibold flex items-center gap-2"><Folder className="h-4 w-4" /> Recent files</h3>
              <div className="mt-3 space-y-2">
                {[
                  { name: "Hero-v4.fig", size: "12 MB", v: "v4" },
                  { name: "Mobile-flow.pdf", size: "2.1 MB", v: "v2" },
                  { name: "Brand-tokens.json", size: "8 KB", v: "v1" },
                  { name: "OG-card.png", size: "420 KB", v: "v1" },
                ].map(f => (
                  <div key={f.name} className="flex items-center gap-3 rounded-md border border-soft bg-white/[0.03] px-3 py-2.5 text-sm">
                    <FileText className="h-4 w-4 text-electric" />
                    <div className="flex-1 truncate">{f.name}</div>
                    <span className="text-xs text-muted-foreground">{f.v}</span>
                    <span className="text-xs text-muted-foreground">{f.size}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-sm font-semibold flex items-center gap-2"><Activity className="h-4 w-4" /> Activity</h3>
              <div className="mt-3 space-y-3 text-sm">
                {[
                  { who: "Aarav", what: "uploaded Hero-v4.fig", when: "10m" },
                  { who: "Ananya", what: "approved mobile wireframes", when: "2h" },
                  { who: "Aarav", what: "logged 3h 20m", when: "5h" },
                  { who: "Camet", what: "released ₹12,000 from escrow", when: "1d" },
                  { who: "Ananya", what: "left a note on Hero section", when: "1d" },
                ].map((a, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-gradient-to-br from-electric to-violet-accent shrink-0" />
                    <div className="flex-1"><span className="font-medium">{a.who}</span> <span className="text-muted-foreground">{a.what}</span></div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> {a.when}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
