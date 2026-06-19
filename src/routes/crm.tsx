import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Plus, ArrowRight, Phone, Mail, MessageSquare, Calendar } from "lucide-react";

export const Route = createFileRoute("/crm")({
  head: () => ({ meta: [{ title: "CRM — Camet" }] }),
  component: CRM,
});

const STAGES = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"] as const;
const DEALS: { id: string; name: string; company: string; value: number; stage: typeof STAGES[number]; warm: number; lastTouch: string; color: string }[] = [
  { id: "d1", name: "Ananya I.", company: "Looma", value: 24000, stage: "Negotiation", warm: 92, lastTouch: "2h ago", color: "oklch(0.66 0.24 295)" },
  { id: "d2", name: "Karan B.", company: "Sundial", value: 14500, stage: "Proposal", warm: 78, lastTouch: "1d ago", color: "oklch(0.72 0.19 250)" },
  { id: "d3", name: "Polaris Labs", company: "Polaris", value: 60000, stage: "Qualified", warm: 64, lastTouch: "3d ago", color: "oklch(0.78 0.16 80)" },
  { id: "d4", name: "Razorpay", company: "Razorpay", value: 120000, stage: "Lead", warm: 45, lastTouch: "5d ago", color: "oklch(0.7 0.18 160)" },
  { id: "d5", name: "MindMate", company: "MindMate", value: 18000, stage: "Won", warm: 100, lastTouch: "—", color: "oklch(0.68 0.22 320)" },
  { id: "d6", name: "Hop", company: "Hop", value: 9500, stage: "Proposal", warm: 70, lastTouch: "6h ago", color: "oklch(0.62 0.21 25)" },
  { id: "d7", name: "BITS Tech Fest", company: "BITSTF", value: 8500, stage: "Lead", warm: 30, lastTouch: "2w ago", color: "oklch(0.7 0.17 200)" },
];

function CRM() {
  const total = DEALS.reduce((s, d) => s + d.value, 0);
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Freelancer CRM"
        title="Your revenue pipeline"
        description="Track every lead, conversation and proposal. Built for student freelancers who think like founders."
        actions={<PrimaryButton><Plus className="h-3.5 w-3.5" /> Add lead</PrimaryButton>}
      />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Pipeline value" value={`₹${(total/1000).toFixed(0)}k`} sub={`${DEALS.length} active deals`} accent="oklch(0.72 0.19 250)" />
          <StatTile label="Won this month" value="₹46,500" sub="3 deals · +28% MoM" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Hot leads" value="3" sub=">80% warm score" accent="oklch(0.78 0.16 80)" />
          <StatTile label="Avg deal size" value="₹32k" sub="last 6 deals" accent="oklch(0.68 0.22 320)" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 overflow-x-auto">
          {STAGES.map(stage => {
            const items = DEALS.filter(d => d.stage === stage);
            const sum = items.reduce((s, d) => s + d.value, 0);
            return (
              <div key={stage} className="min-w-[240px]">
                <div className="flex items-center justify-between px-1 mb-2">
                  <div className="text-sm font-medium">{stage}</div>
                  <div className="text-[11px] text-muted-foreground">₹{(sum/1000).toFixed(0)}k · {items.length}</div>
                </div>
                <div className="space-y-2">
                  {items.map(d => (
                    <Card key={d.id} className="!p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full grid place-items-center text-[11px] font-semibold text-white" style={{ background: d.color }}>{d.company[0]}</div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{d.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">{d.company}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-sm font-semibold">₹{d.value.toLocaleString()}</div>
                        <Pill tone={d.warm > 80 ? "success" : d.warm > 60 ? "info" : "default"}>{d.warm}% warm</Pill>
                      </div>
                      <div className="mt-2 text-[11px] text-muted-foreground">Last touch · {d.lastTouch}</div>
                    </Card>
                  ))}
                  {items.length === 0 && <div className="rounded-lg border border-dashed border-soft p-6 text-center text-xs text-muted-foreground">No deals</div>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-sm font-semibold">Follow-ups today</h3>
            <div className="mt-4 space-y-3">
              {[
                { icon: Phone, name: "Call Ananya — finalize scope", time: "3:00 PM" },
                { icon: Mail, name: "Send proposal to Sundial", time: "5:30 PM" },
                { icon: MessageSquare, name: "Nudge Polaris Labs on intro", time: "Tonight" },
                { icon: Calendar, name: "Discovery call with Razorpay", time: "Tomorrow 11AM" },
              ].map((f, i) => {
                const Icon = f.icon;
                return (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-soft bg-white/[0.03] px-3 py-2.5">
                    <div className="h-8 w-8 rounded-md grid place-items-center bg-electric/15 text-electric"><Icon className="h-4 w-4" /></div>
                    <div className="flex-1 text-sm">{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.time}</div>
                    <GhostButton className="!py-1 !px-2 text-xs">Done <ArrowRight className="h-3 w-3" /></GhostButton>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold">Repeat customers</h3>
            <div className="mt-4 space-y-3">
              {[
                { name: "Looma", orders: 7, ltv: "₹84k" },
                { name: "MindMate", orders: 4, ltv: "₹62k" },
                { name: "Polaris Labs", orders: 3, ltv: "₹38k" },
              ].map(c => (
                <div key={c.name} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.orders} orders</div>
                  </div>
                  <div className="text-sm font-semibold">{c.ltv} LTV</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>
    </SiteShell>
  );
}
