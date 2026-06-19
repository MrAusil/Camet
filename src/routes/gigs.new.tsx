import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Upload, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, Card, PrimaryButton, GhostButton } from "@/components/site/Primitives";

export const Route = createFileRoute("/gigs/new")({
  head: () => ({
    meta: [
      { title: "Create a gig — Camet" },
      { name: "description", content: "List a new service on the campus marketplace." },
    ],
  }),
  component: NewGigPage,
});

const steps = ["Basic Details", "Pricing", "Portfolio", "Preview"] as const;

function NewGigPage() {
  const [step, setStep] = useState(0);
  return (
    <SiteShell>
      <Section className="pt-16 pb-8">
        <EyebrowChip>Create a gig</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-5xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Turn your skill <br/><span className="text-gradient-brand">into a listing.</span>
        </h1>

        <div className="mt-10 flex items-center gap-4">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3 flex-1">
              <div className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-medium transition ${i<step ? "bg-success/20 border-success text-success" : i===step ? "bg-electric/15 border-electric text-foreground ring-brand" : "border-soft text-muted-foreground"}`}>
                {i < step ? <Check className="h-4 w-4"/> : i+1}
              </div>
              <div className="hidden sm:block text-xs">
                <div className={`${i===step ? "text-foreground" : "text-muted-foreground"} font-medium`}>{s}</div>
                <div className="text-[10px] text-muted-foreground">Step {i+1} of 4</div>
              </div>
              {i < steps.length-1 && <div className="flex-1 h-px bg-white/[0.08]" />}
            </div>
          ))}
        </div>
      </Section>

      <Section className="py-6">
        <Card className="p-8">
          {step === 0 && <BasicDetails />}
          {step === 1 && <Pricing />}
          {step === 2 && <Portfolio />}
          {step === 3 && <Preview />}

          <div className="mt-10 flex items-center justify-between pt-6 border-t border-soft">
            <GhostButton onClick={() => setStep((s) => Math.max(0, s-1))} disabled={step===0}>
              <ChevronLeft className="h-3.5 w-3.5"/> Back
            </GhostButton>
            {step < steps.length-1 ? (
              <PrimaryButton onClick={() => setStep((s) => Math.min(steps.length-1, s+1))}>
                Continue <ChevronRight className="h-3.5 w-3.5"/>
              </PrimaryButton>
            ) : (
              <PrimaryButton><Sparkles className="h-3.5 w-3.5"/> Publish gig</PrimaryButton>
            )}
          </div>
        </Card>
      </Section>
    </SiteShell>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-2">{children}</div>
      {hint && <div className="mt-1.5 text-[11px] text-muted-foreground">{hint}</div>}
    </label>
  );
}
const inp = "w-full rounded-lg border border-soft bg-background/60 px-3 py-2.5 text-sm outline-none focus:border-white/20 focus:ring-2 focus:ring-[color:oklch(0.72_0.19_250/0.35)]";

function BasicDetails() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="md:col-span-2">
        <Field label="Gig title" hint="A clear, scannable title sells better.">
          <input className={inp} placeholder="I will design a premium SaaS landing page" />
        </Field>
      </div>
      <Field label="Category"><select className={inp}><option>Web Development</option><option>UI/UX Design</option><option>Video Editing</option></select></Field>
      <Field label="Sub-category"><select className={inp}><option>Landing pages</option><option>Dashboards</option><option>Marketing sites</option></select></Field>
      <div className="md:col-span-2">
        <Field label="Description">
          <textarea rows={5} className={inp} placeholder="Describe your service, process, and what's included…" />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label="Skills & tags">
          <div className="flex flex-wrap gap-2">
            {["React","Next.js","Tailwind","Framer Motion","TypeScript"].map((t) => (
              <span key={t} className="rounded-full border border-soft bg-white/[0.04] px-3 py-1 text-xs">{t} ×</span>
            ))}
            <button className="rounded-full border border-dashed border-soft px-3 py-1 text-xs text-muted-foreground">+ Add</button>
          </div>
        </Field>
      </div>
    </div>
  );
}

function Pricing() {
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {[
        { n: "Basic", p: 89, d: "3 days", f: ["1 page","2 revisions","Mobile responsive"] },
        { n: "Standard", p: 199, d: "5 days", f: ["Up to 5 sections","5 revisions","CMS integration"], hi: true },
        { n: "Pro", p: 480, d: "10 days", f: ["Full site","Unlimited revisions","Framer + CMS","Animation pass"] },
      ].map((t) => (
        <div key={t.n} className={`relative rounded-2xl border p-6 ${t.hi ? "border-electric/40 bg-electric/[0.05] shadow-glow" : "border-soft bg-surface/60"}`}>
          {t.hi && <span className="absolute -top-3 right-4 text-[10px] uppercase tracking-widest rounded-full bg-electric text-background px-2.5 py-1 font-semibold">Popular</span>}
          <div className="text-sm font-semibold">{t.n}</div>
          <div className="mt-3 text-3xl font-semibold">${t.p}</div>
          <div className="text-[11px] text-muted-foreground">Delivered in {t.d}</div>
          <ul className="mt-5 space-y-2 text-sm">
            {t.f.map((f) => (
              <li key={f} className="flex items-center gap-2 text-foreground/85"><Check className="h-3.5 w-3.5 text-success"/> {f}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Portfolio() {
  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[1,2,3].map((i) => (
          <div key={i} className="aspect-video rounded-xl border border-dashed border-soft grid place-items-center text-muted-foreground hover:border-white/15 cursor-pointer">
            <div className="text-center">
              <Upload className="mx-auto h-5 w-5"/>
              <div className="mt-2 text-xs">Upload work {i}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Up to 6 visual samples · PNG, JPG, MP4 · 10MB each.</p>
    </div>
  );
}

function Preview() {
  return (
    <div className="rounded-2xl border border-soft bg-surface/60 p-6">
      <div className="text-xs text-muted-foreground">Preview</div>
      <h3 className="mt-3 text-xl font-semibold">Premium SaaS landing page · Next.js + Tailwind</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-xl">A modern, animated landing page tailored to your brand. Includes hero, features, pricing, and CMS-ready sections.</p>
      <div className="mt-5 flex items-center gap-4 text-sm">
        <span className="rounded-md border border-soft px-2 py-1 text-[11px]">⭐ New seller</span>
        <span className="text-muted-foreground">Starting at <span className="font-semibold text-foreground">$89</span></span>
      </div>
    </div>
  );
}
