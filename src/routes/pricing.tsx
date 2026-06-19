import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { PLANS } from "@/lib/market-data";
import { Check, Sparkles } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "Pricing — Camet" }] }),
  component: Pricing,
});

function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Plans"
        title="Pricing built for student earners."
        description="Stay free forever. Upgrade when the gigs start flowing — and pay it back to your campus."
      />
      <Section className="!py-12 space-y-10">
        <div className="flex items-center justify-center gap-3">
          <span className={`text-sm ${!yearly ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
          <button onClick={() => setYearly(!yearly)} className="relative h-7 w-12 rounded-full border border-soft bg-white/[0.06]">
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-all ${yearly ? "left-6" : "left-0.5"}`} />
          </button>
          <span className={`text-sm ${yearly ? "text-foreground" : "text-muted-foreground"}`}>Yearly <span className="text-success text-xs">save 20%</span></span>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map(p => {
            const price = yearly ? Math.round(p.price * 0.8) : p.price;
            return (
              <Card key={p.name} className={`relative ${p.highlight ? "!border-electric/50 ring-1 ring-electric/30" : ""}`}>
                {p.highlight && <div className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-electric to-violet-accent px-2.5 py-1 text-[10px] font-semibold text-background"><Sparkles className="h-3 w-3" /> Most popular</div>}
                <div className="text-sm text-muted-foreground">{p.tag}</div>
                <div className="mt-1 text-2xl font-semibold">{p.name}</div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight">₹{price}</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
                {yearly && p.price > 0 && <div className="text-xs text-muted-foreground mt-1">Billed ₹{(price * 12).toLocaleString()} yearly</div>}
                <ul className="mt-6 space-y-2.5">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /><span>{f}</span></li>
                  ))}
                </ul>
                <div className="mt-6">
                  {p.highlight ? <PrimaryButton className="w-full">{p.cta}</PrimaryButton> : <GhostButton className="w-full">{p.cta}</GhostButton>}
                </div>
              </Card>
            );
          })}
        </div>

        <Card>
          <h3 className="text-lg font-semibold">Compare features</h3>
          <div className="mt-4 overflow-hidden rounded-xl border border-soft">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03]">
                <tr><th className="text-left px-4 py-3 font-medium">Feature</th>{PLANS.map(p => <th key={p.name} className="text-left px-4 py-3 font-medium">{p.name}</th>)}</tr>
              </thead>
              <tbody>
                {[
                  ["Active gigs", "3", "Unlimited", "Unlimited"],
                  ["Platform fee", "5%", "3%", "2%"],
                  ["Search placement", "Standard", "Priority", "Featured"],
                  ["Analytics", "Basic", "Advanced", "API access"],
                  ["Profile boosts /mo", "—", "3", "Unlimited"],
                  ["Animated profile frame", "—", "—", "✓"],
                  ["Success manager", "—", "—", "Dedicated"],
                ].map((row, i) => (
                  <tr key={i} className="border-t border-soft">
                    {row.map((c, j) => <td key={j} className={`px-4 py-3 ${j === 0 ? "text-muted-foreground" : ""}`}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
