import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Shield, Lock, ArrowRight, CheckCircle2, RotateCcw, AlertTriangle, Clock } from "lucide-react";

export const Route = createFileRoute("/escrow")({
  head: () => ({ meta: [{ title: "Escrow — Camet" }] }),
  component: Escrow,
});

const STAGES = [
  { icon: Lock, title: "Payment Secured", desc: "Client funds verified and encrypted.", state: "done" },
  { icon: Shield, title: "Escrow Holding", desc: "₹38,500 held in Camet vault.", state: "active" },
  { icon: Clock, title: "Work In Progress", desc: "Milestones updating in real-time.", state: "pending" },
  { icon: CheckCircle2, title: "Funds Released", desc: "Auto-payout 24h after acceptance.", state: "pending" },
];

function Escrow() {
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Trust infrastructure"
        title="Camet Escrow"
        description="Money is never touched, never lost, never misrouted. Every rupee held under a 256-bit vault until delivery is accepted."
        actions={<><GhostButton><RotateCcw className="h-3.5 w-3.5" /> Refund history</GhostButton><PrimaryButton>Withdraw available <ArrowRight className="h-3.5 w-3.5" /></PrimaryButton></>}
      />

      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="In escrow" value="₹38,500" sub="across 3 orders" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Releasing today" value="₹12,000" sub="Looma — milestone 2" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Available" value="₹84,200" sub="ready to withdraw" accent="oklch(0.78 0.16 80)" />
          <StatTile label="Disputes" value="1" sub="₹9,500 frozen" accent="oklch(0.62 0.23 25)" />
        </div>

        <Card>
          <div className="flex items-center gap-2 text-sm">
            <Shield className="h-4 w-4 text-success" />
            <span className="font-medium">Order #o-1042 — Landing page redesign for Looma</span>
            <Pill tone="info">Stage 2 of 4</Pill>
          </div>
          <div className="mt-8 grid md:grid-cols-4 gap-3 relative">
            <div className="absolute top-7 left-[12%] right-[12%] h-px bg-gradient-to-r from-electric/40 via-electric/20 to-transparent hidden md:block" />
            {STAGES.map((s) => {
              const Icon = s.icon;
              const tone = s.state === "done" ? "success" : s.state === "active" ? "info" : "default";
              return (
                <div key={s.title} className="relative rounded-xl border border-soft bg-white/[0.03] p-4">
                  <div className={`h-10 w-10 rounded-full grid place-items-center border ${s.state === "done" ? "bg-success/15 border-success/40" : s.state === "active" ? "bg-electric/15 border-electric/40 animate-pulse" : "bg-white/[0.04] border-soft"}`}>
                    <Icon className={`h-4 w-4 ${s.state === "done" ? "text-success" : s.state === "active" ? "text-electric" : "text-muted-foreground"}`} />
                  </div>
                  <div className="mt-3 text-sm font-medium">{s.title}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.desc}</div>
                  <div className="mt-3"><Pill tone={tone as "success"|"info"|"default"}>{s.state}</Pill></div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <h3 className="text-lg font-semibold flex items-center gap-2"><Lock className="h-4 w-4 text-electric" /> Why Camet Escrow</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {["256-bit encrypted vault — funds never touch freelancer accounts directly.", "Milestone-based release — partial payouts on staged delivery.", "24h dispute window before auto-release.", "Verified UPI + bank rails for instant withdrawal.", "Insurance up to ₹50,000 per order."].map(t => (
                <li key={t} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" /> {t}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h3 className="text-lg font-semibold flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-warning" /> Refund & dispute</h3>
            <div className="mt-4 space-y-3">
              {[
                { title: "Refund processing", desc: "Cancellations refund within 3 business days to the original method.", tone: "info" as const },
                { title: "Active dispute (#o-1037)", desc: "₹9,500 frozen — evidence under review by Camet Trust team.", tone: "danger" as const },
                { title: "Mediation guarantee", desc: "Human mediator response within 48h, decision within 7 days.", tone: "default" as const },
              ].map(c => (
                <div key={c.title} className="rounded-lg border border-soft bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between"><span className="text-sm font-medium">{c.title}</span><Pill tone={c.tone}>policy</Pill></div>
                  <p className="text-xs text-muted-foreground mt-1.5">{c.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>
    </SiteShell>
  );
}
