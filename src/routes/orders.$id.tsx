import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, PrimaryButton, GhostButton } from "@/components/site/Primitives";
import { ShieldCheck, Lock, CheckCircle2, Clock, FileText, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders/$id")({
  head: ({ params }) => ({ meta: [{ title: `Order ${params.id} — Camet` }] }),
  component: OrderPage,
});

const STAGES = ["Requested", "Accepted", "In Progress", "Review", "Delivered", "Completed"] as const;

function OrderPage() {
  const { id } = Route.useParams();
  const current = 2; // In Progress
  return (
    <SiteShell>
      <Section className="py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          <div className="space-y-6">
            <div className="rounded-3xl border border-soft bg-surface/60 p-8 backdrop-blur">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Order #{id}</div>
                  <h1 className="mt-1 text-2xl font-semibold tracking-tight">Landing page for MindMate</h1>
                  <p className="mt-1 text-sm text-muted-foreground">Client: Ananya Iyer • IIT Bombay</p>
                </div>
                <div className="rounded-full border border-soft bg-electric/[0.1] px-3 py-1 text-[11px] text-electric">In Progress</div>
              </div>

              <div className="mt-8">
                <div className="relative flex items-center">
                  {STAGES.map((s, i) => {
                    const done = i < current;
                    const active = i === current;
                    return (
                      <div key={s} className="relative flex flex-1 flex-col items-center">
                        <div className={cn(
                          "grid h-8 w-8 place-items-center rounded-full border transition",
                          done ? "border-[oklch(0.72_0.17_160)] bg-[oklch(0.72_0.17_160)] text-background" :
                          active ? "border-electric bg-electric/15 text-electric ring-4 ring-electric/15" :
                          "border-soft text-muted-foreground bg-surface",
                        )}>
                          {done ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-xs">{i + 1}</span>}
                        </div>
                        <div className={cn("mt-2 text-[10px] uppercase tracking-wider", active ? "text-foreground" : "text-muted-foreground")}>{s}</div>
                        {i < STAGES.length - 1 && (
                          <div className={cn("absolute left-1/2 top-4 h-px w-full -z-10", done ? "bg-[oklch(0.72_0.17_160)]" : "bg-white/[0.08]")} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-soft bg-surface/60 p-5">
                <div className="text-xs text-muted-foreground">Brief</div>
                <p className="mt-2 text-sm">Single-page marketing site for MindMate (mental wellness for students). 4 sections + CTA. Tone: warm, calming, not clinical.</p>
                <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-electric"><FileText className="h-3 w-3" /> brief.pdf</div>
              </div>
              <div className="rounded-2xl border border-soft bg-surface/60 p-5">
                <div className="text-xs text-muted-foreground">Timeline</div>
                <ul className="mt-2 space-y-2 text-sm">
                  <li className="flex justify-between"><span>Kickoff</span><span className="text-muted-foreground">Mar 02</span></li>
                  <li className="flex justify-between"><span>Wireframes</span><span className="text-muted-foreground">Mar 04 ✓</span></li>
                  <li className="flex justify-between"><span>Visual draft</span><span className="text-foreground">Mar 07 (today)</span></li>
                  <li className="flex justify-between"><span>Delivery</span><span className="text-muted-foreground">Mar 10</span></li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-soft bg-surface/60 p-5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Activity</div>
                <GhostButton><MessageSquare className="h-3.5 w-3.5" /> Open chat</GhostButton>
              </div>
              <ol className="mt-4 relative ml-2 border-l border-soft">
                {[
                  { t: "Wireframes approved", u: "Ananya", w: "2h ago" },
                  { t: "Wireframe v2 uploaded", u: "You", w: "5h ago" },
                  { t: "Brief revised — added testimonials", u: "Ananya", w: "1d ago" },
                ].map((a, i) => (
                  <li key={i} className="mb-3 ml-4">
                    <span className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-electric" />
                    <div className="text-sm">{a.t}</div>
                    <div className="text-[11px] text-muted-foreground">{a.u} • {a.w}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-soft bg-gradient-to-br from-[oklch(0.72_0.17_160/0.18)] to-transparent p-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-soft bg-white/[0.06] px-2.5 py-1 text-[11px] text-[oklch(0.85_0.17_160)]"><ShieldCheck className="h-3 w-3" /> Escrow active</div>
              <div className="mt-3 text-sm">Payment is secured.</div>
              <div className="mt-1 text-2xl font-semibold tracking-tight">₹18,000</div>
              <p className="mt-1 text-[11px] text-muted-foreground">Released to you on client approval.</p>
              <ul className="mt-4 space-y-2 text-xs">
                <li className="flex items-center gap-2"><Lock className="h-3 w-3 text-[oklch(0.85_0.17_160)]" /> Funds held by Camet</li>
                <li className="flex items-center gap-2"><Clock className="h-3 w-3 text-[oklch(0.85_0.17_160)]" /> 48h auto-release after delivery</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-3 w-3 text-[oklch(0.85_0.17_160)]" /> Dispute protection included</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-soft bg-surface/60 p-5">
              <div className="text-xs text-muted-foreground">Actions</div>
              <div className="mt-3 grid gap-2">
                <PrimaryButton>Deliver work</PrimaryButton>
                <GhostButton>Request extension</GhostButton>
                <GhostButton>Open a dispute</GhostButton>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </SiteShell>
  );
}
