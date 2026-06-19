import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Download, Wallet, TrendingUp } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, Card } from "@/components/site/Primitives";

export const Route = createFileRoute("/earnings")({
  head: () => ({
    meta: [
      { title: "Earnings — Camet" },
      { name: "description", content: "Track your revenue, withdrawals, and growth." },
    ],
  }),
  component: EarningsPage,
});

const withdrawals = [
  { d: "May 28", m: "Bank transfer", a: "$2,400", s: "Completed" },
  { d: "May 14", m: "PayPal", a: "$980", s: "Completed" },
  { d: "Apr 30", m: "Bank transfer", a: "$1,720", s: "Completed" },
  { d: "Apr 12", m: "Stripe", a: "$640", s: "Pending" },
];

function EarningsPage() {
  return (
    <SiteShell>
      <Section className="pt-16 pb-10">
        <EyebrowChip>Earnings</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-5xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Your <span className="text-gradient-brand">campus revenue</span>.
        </h1>
      </Section>

      <Section className="py-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: "Lifetime", v: "$24,180", d: "+18% MoM", i: Wallet },
            { l: "This month", v: "$3,240", d: "+9%", i: TrendingUp },
            { l: "Pending", v: "$1,120", d: "3 orders", i: Wallet },
            { l: "Available", v: "$2,460", d: "Ready to withdraw", i: Download },
          ].map((k) => (
            <Card key={k.l} className="p-5">
              <div className="flex items-center justify-between text-muted-foreground">
                <div className="text-[11px] uppercase tracking-widest">{k.l}</div>
                <k.i className="h-3.5 w-3.5" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">{k.v}</div>
              <div className="mt-1 text-[11px] text-success flex items-center gap-1"><ArrowUpRight className="h-3 w-3"/>{k.d}</div>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="text-sm font-medium">Revenue growth</h3>
              <p className="text-[11px] text-muted-foreground">Trailing 12 months</p>
            </div>
            <button className="rounded-lg bg-foreground text-background text-xs font-medium px-3 py-1.5 inline-flex items-center gap-1.5">
              <Download className="h-3 w-3"/> Withdraw funds
            </button>
          </div>
          <Bars />
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="p-5 border-b border-soft">
            <h3 className="text-sm font-medium">Withdrawals</h3>
          </div>
          <div className="grid grid-cols-12 px-5 py-3 text-[11px] uppercase tracking-widest text-muted-foreground border-b border-soft">
            <div className="col-span-3">Date</div>
            <div className="col-span-5">Method</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-2 text-right">Status</div>
          </div>
          {withdrawals.map((w) => (
            <div key={w.d} className="grid grid-cols-12 px-5 py-4 text-sm border-b border-soft last:border-0">
              <div className="col-span-3 text-muted-foreground">{w.d}</div>
              <div className="col-span-5">{w.m}</div>
              <div className="col-span-2 text-right font-medium">{w.a}</div>
              <div className="col-span-2 text-right">
                <span className={`text-[11px] rounded-md border border-soft px-2 py-0.5 ${w.s === "Completed" ? "text-success" : "text-warning"}`}>{w.s}</span>
              </div>
            </div>
          ))}
        </Card>
      </Section>
    </SiteShell>
  );
}

function Bars() {
  const months = ["J","F","M","A","M","J","J","A","S","O","N","D"];
  const vals = [12,18,14,24,22,30,28,36,32,42,38,52];
  const max = 60;
  return (
    <div className="mt-8 flex items-end gap-3 h-48">
      {vals.map((v,i)=>(
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full rounded-md bg-gradient-to-t from-[oklch(0.72_0.19_250/0.15)] to-[oklch(0.66_0.24_295/0.9)] hover-lift relative" style={{ height: `${(v/max)*100}%` }}>
            <span className="absolute inset-x-0 -top-5 text-center text-[10px] text-muted-foreground">${v*100}</span>
          </div>
          <span className="text-[10px] text-muted-foreground">{months[i]}</span>
        </div>
      ))}
    </div>
  );
}
