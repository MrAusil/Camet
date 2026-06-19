import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, GhostButton, Section } from "@/components/site/Primitives";
import { Users, Briefcase, CreditCard, ShieldAlert, FileText, MapPin, Crown, BarChart3, EyeOff, Activity, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Camet" }] }),
  component: Admin,
});

const NAV = [
  { icon: BarChart3, label: "Overview", active: true },
  { icon: Users, label: "Users" },
  { icon: Briefcase, label: "Projects" },
  { icon: CreditCard, label: "Payments" },
  { icon: ShieldAlert, label: "Disputes" },
  { icon: FileText, label: "Reports" },
  { icon: MapPin, label: "Campuses" },
  { icon: Crown, label: "Ambassadors" },
  { icon: EyeOff, label: "Moderation" },
  { icon: Activity, label: "Activity logs" },
];

function Admin() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Operations" title="Admin Control Center" description="The single pane of glass for Camet ops. Live, audited, role-gated." actions={<Pill tone="success">All systems normal</Pill>} />
      <Section className="!py-12 grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="lg:sticky lg:top-24 self-start">
          <div className="space-y-1">
            {NAV.map(n => {
              const Icon = n.icon;
              return (
                <button key={n.label} className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition ${n.active ? "bg-white/[0.06] text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"}`}>
                  <Icon className="h-4 w-4" /> {n.label}
                </button>
              );
            })}
          </div>
          <Link to="/admin/fraud"><GhostButton className="w-full mt-4"><AlertTriangle className="h-3.5 w-3.5" /> Fraud center</GhostButton></Link>
        </aside>

        <div className="space-y-6">
          <div className="grid md:grid-cols-4 gap-3">
            <StatTile label="Users (30d)" value="42,180" sub="+8.2% MoM" accent="oklch(0.72 0.19 250)" />
            <StatTile label="GMV (30d)" value="₹84.2L" sub="+22% MoM" accent="oklch(0.7 0.18 160)" />
            <StatTile label="Take rate" value="3.8%" sub="₹3.2L net" accent="oklch(0.78 0.16 80)" />
            <StatTile label="Open disputes" value="14" sub="2 critical" accent="oklch(0.62 0.23 25)" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-sm font-semibold">Verification queue</h3>
              <div className="mt-3 space-y-2">
                {[
                  { name: "Ria Sharma", campus: "BHU", type: "Student ID", time: "5m" },
                  { name: "Karan B.", campus: "BITS Pilani", type: "Skill test", time: "1h" },
                  { name: "Mei Liu", campus: "IISc", type: "Portfolio", time: "3h" },
                  { name: "Polaris Labs", campus: "BITS", type: "Startup verification", time: "6h" },
                ].map((v, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-3 py-2.5">
                    <div className="text-sm"><div className="font-medium">{v.name}</div><div className="text-xs text-muted-foreground">{v.campus} · {v.type}</div></div>
                    <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{v.time}</span><GhostButton className="!py-1 !px-2 text-xs">Review</GhostButton></div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-sm font-semibold">Activity log</h3>
              <div className="mt-3 space-y-2 text-sm">
                {[
                  { who: "admin@camet", what: "released ₹38k disputed funds (#D-2089)", time: "12m" },
                  { who: "system", what: "auto-flagged 3 accounts for review", time: "1h" },
                  { who: "priya@camet", what: "approved IIT-D ambassador application", time: "2h" },
                  { who: "system", what: "Pro plan renewed for 12 users", time: "3h" },
                  { who: "admin@camet", what: "suspended account u-4821 for ToS", time: "5h" },
                ].map((a, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-electric mt-2" />
                    <div className="flex-1"><span className="font-mono text-xs text-muted-foreground">{a.who}</span> <span>{a.what}</span></div>
                    <span className="text-xs text-muted-foreground">{a.time}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <h3 className="text-sm font-semibold">Top campuses by GMV</h3>
            <div className="mt-4 space-y-2">
              {[
                { c: "IIT Bombay", g: 1240000, p: 88 },
                { c: "IIT Delhi", g: 980000, p: 70 },
                { c: "BITS Pilani", g: 720000, p: 52 },
                { c: "NIT Trichy", g: 510000, p: 36 },
                { c: "DTU", g: 380000, p: 27 },
              ].map(r => (
                <div key={r.c} className="grid grid-cols-[140px_1fr_120px] items-center gap-3">
                  <div className="text-sm">{r.c}</div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${r.p}%` }} /></div>
                  <div className="text-sm font-semibold text-right">₹{(r.g/100000).toFixed(1)}L</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>
    </SiteShell>
  );
}
