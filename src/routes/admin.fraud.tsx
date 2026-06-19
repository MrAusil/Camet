import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, Pill, StatTile } from "@/components/site/PageHeader";
import { Card, GhostButton, Section } from "@/components/site/Primitives";
import { AlertTriangle, ShieldAlert, Eye, UserX, Flag, MessageSquareWarning } from "lucide-react";

export const Route = createFileRoute("/admin/fraud")({
  head: () => ({ meta: [{ title: "Fraud Center — Camet" }] }),
  component: Fraud,
});

const FLAGS = [
  { icon: AlertTriangle, t: "Suspicious payments", n: 7, tone: "danger" as const, desc: "Unusual velocity from 3 accounts" },
  { icon: MessageSquareWarning, t: "Fake reviews", n: 4, tone: "warning" as const, desc: "Pattern matched across 12 gigs" },
  { icon: Flag, t: "Spam messages", n: 18, tone: "warning" as const, desc: "Auto-throttled, awaiting review" },
  { icon: UserX, t: "Duplicate accounts", n: 5, tone: "danger" as const, desc: "Device + IP cluster detected" },
  { icon: ShieldAlert, t: "Abuse reports", n: 11, tone: "info" as const, desc: "From verified students" },
  { icon: Eye, t: "Verification issues", n: 9, tone: "default" as const, desc: "Mismatched IDs / blurred docs" },
];

const CASES = [
  { id: "F-2210", subj: "u-4821 — payment velocity 14× baseline", sev: "Critical", source: "Auto", color: "danger" as const },
  { id: "F-2209", subj: "Gig g-1842 — 12 5★ reviews in 6h", sev: "High", source: "Auto", color: "warning" as const },
  { id: "F-2208", subj: "u-3120 / u-3121 — same device fingerprint", sev: "High", source: "Auto", color: "danger" as const },
  { id: "F-2207", subj: "u-5012 — abusive language report ×3", sev: "Medium", source: "User", color: "info" as const },
  { id: "F-2206", subj: "u-1199 — ID photo mismatch", sev: "Low", source: "Auto", color: "default" as const },
];

function Fraud() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Trust & safety" title="Fraud detection" description="Live alerts, signal-fused detection, human-in-the-loop review." actions={<Pill tone="warning"><AlertTriangle className="h-3 w-3" /> 2 critical</Pill>} />
      <Section className="!py-12 space-y-8">
        <div className="grid md:grid-cols-4 gap-3">
          <StatTile label="Open flags (24h)" value="54" sub="+12 vs yesterday" accent="oklch(0.62 0.23 25)" />
          <StatTile label="Avg resolution" value="2.4h" sub="median" accent="oklch(0.72 0.19 250)" />
          <StatTile label="False positives" value="6.1%" sub="↓ 1.4pt MoM" accent="oklch(0.7 0.18 160)" />
          <StatTile label="GMV protected" value="₹4.8L" sub="this month" accent="oklch(0.78 0.16 80)" />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {FLAGS.map(f => {
            const Icon = f.icon;
            return (
              <Card key={f.t}>
                <div className="flex items-start gap-3">
                  <div className={`h-10 w-10 rounded-lg grid place-items-center ${f.tone === "danger" ? "bg-destructive/15 text-destructive" : f.tone === "warning" ? "bg-warning/15 text-warning" : f.tone === "info" ? "bg-electric/15 text-electric" : "bg-white/[0.05] text-muted-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between"><div className="text-sm font-medium">{f.t}</div><Pill tone={f.tone}>{f.n}</Pill></div>
                    <div className="text-xs text-muted-foreground mt-1">{f.desc}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card className="!p-0 overflow-hidden">
          <div className="grid grid-cols-[120px_1fr_120px_100px_120px] px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground border-b border-soft">
            <div>Case</div><div>Subject</div><div>Severity</div><div>Source</div><div className="text-right">Action</div>
          </div>
          {CASES.map(c => (
            <div key={c.id} className="grid grid-cols-[120px_1fr_120px_100px_120px] items-center px-5 py-3.5 border-b border-soft last:border-0 hover:bg-white/[0.03] text-sm">
              <div className="font-mono text-xs">{c.id}</div>
              <div className="truncate">{c.subj}</div>
              <div><Pill tone={c.color}>{c.sev}</Pill></div>
              <div className="text-xs text-muted-foreground">{c.source}</div>
              <div className="flex items-center justify-end gap-2">
                <GhostButton className="!py-1 !px-2 text-xs">Dismiss</GhostButton>
                <GhostButton className="!py-1 !px-2 text-xs">Review</GhostButton>
              </div>
            </div>
          ))}
        </Card>
      </Section>
    </SiteShell>
  );
}
