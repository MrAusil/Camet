import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { Card, Section } from "@/components/site/Primitives";

import { Quote } from "lucide-react";

export const Route = createFileRoute("/stories")({
  head: () => ({ meta: [{ title: "Success Stories — Camet" }] }),
  component: Stories,
});

const FEATURED = [
  { name: "Aarav Khanna", role: "Founder, Looma · IIT Bombay", earned: "₹14.2L", quote: "Started selling logos on Instagram. Now I run a 3-person design studio and pay my tuition with leftover money.", color: "oklch(0.66 0.24 295)" },
  { name: "Sneha R.", role: "Top freelancer · NIT Trichy", earned: "₹6.8L in semester 2", quote: "I funded my family's first international trip before my third semester ended. Camet gave me leverage no internship ever did.", color: "oklch(0.78 0.16 80)" },
  { name: "Polaris Labs", role: "Pre-seed startup · BITS Pilani", earned: "$120k raised", quote: "We hired our first 4 engineers on Camet. They shipped faster than any team I've worked with — even ex-FAANG ones.", color: "oklch(0.72 0.19 250)" },
];

const MINI = [
  { n: "Priya N.", c: "IIIT Hyderabad", v: "₹3.4L · 60 projects" },
  { n: "Karan B.", c: "BITS Pilani", v: "₹4.1L · 32 clients" },
  { n: "Leo H.", c: "DTU", v: "₹2.8L · 18 startups" },
  { n: "Mei L.", c: "IISc", v: "₹2.2L · 24 brands" },
  { n: "Noah W.", c: "Cambridge", v: "$3.2k · 11 articles" },
  { n: "Ava T.", c: "RISD", v: "$5.8k · 9 brands" },
];

function Stories() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Success stories" title="What happens when students get leverage." description="Real numbers, real names, real receipts. These are the people Camet is built for." />
      <Section className="!py-12 space-y-8">
        <div className="grid lg:grid-cols-3 gap-5">
          {FEATURED.map(s => (
            <Card key={s.name} className="!p-0 overflow-hidden">
              <div className="relative aspect-[4/3]" style={{ background: `linear-gradient(135deg, ${s.color}, oklch(0.18 0.02 265))` }}>
                <div className="absolute inset-0 bg-dotgrid opacity-25" />
                <Quote className="absolute top-4 left-4 h-6 w-6 text-white/40" />
              </div>
              <div className="p-5">
                <div className="text-lg font-semibold">{s.name}</div>
                <div className="text-xs text-muted-foreground">{s.role}</div>
                <div className="mt-3 text-2xl font-semibold tracking-tight" style={{ color: s.color }}>{s.earned}</div>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">"{s.quote}"</p>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <h3 className="text-lg font-semibold">More builders shipping on Camet</h3>
          <div className="mt-4 grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* mini list below */}
            {MINI.map((m, i) => (
              <div key={i} className="rounded-xl border border-soft bg-white/[0.03] p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-electric to-violet-accent" />
                <div className="flex-1"><div className="text-sm font-medium">{m.n}</div><div className="text-xs text-muted-foreground">{m.c}</div></div>
                <div className="text-xs font-medium">{m.v}</div>
              </div>
            ))}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}
