import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, PrimaryButton, GhostButton } from "@/components/site/Primitives";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, DollarSign, Briefcase, FolderOpen, Rocket, Compass, Sparkles, Rocket as RocketIcon } from "lucide-react";
import confetti from "canvas-confetti";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Get started — Camet" }, { name: "description", content: "Set up your Camet profile in 60 seconds." }] }),
  component: OnboardingPage,
});

const INTENTS = [
  { id: "earn",    label: "Earn money",         icon: DollarSign, desc: "Offer services & build income." },
  { id: "hire",    label: "Hire talent",        icon: Briefcase,  desc: "Find vetted student freelancers." },
  { id: "build",   label: "Build my portfolio", icon: FolderOpen, desc: "Ship real work for real teams." },
  { id: "join",    label: "Join startups",      icon: Rocket,     desc: "Co-found or join a student team." },
  { id: "explore", label: "Just exploring",     icon: Compass,    desc: "Wander the campus ecosystem." },
];

const SKILLS = ["React","Next.js","TypeScript","Node.js","Python","UI Design","UX Research","Figma","Webflow","Framer","Video Editing","Motion","After Effects","Photography","Content Writing","Copywriting","Marketing","SEO","Growth","AI","ML","Prompt Engineering","Data Viz","No-code","iOS","Android"];

const GOALS = [
  "Earn ₹10k this month",
  "Reach 100 portfolio views",
  "Land first paid client",
  "Get featured on leaderboard",
  "Join a YC-backed team",
  "Build something I'm proud of",
];

function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [intent, setIntent] = useState<string | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [profile, setProfile] = useState({ name: "", university: "", year: "" });

  const steps = ["Intent", "Skills", "Goals", "Profile", "Done"];
  const next = () => {
    if (step === 3) {
      confetti({ particleCount: 160, spread: 100, origin: { y: 0.35 }, colors: ["#6aa6ff", "#b486ff", "#7be3b9", "#ffe27a"] });
    }
    setStep((s) => Math.min(s + 1, 4));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const canNext =
    (step === 0 && !!intent) ||
    (step === 1 && skills.length >= 3) ||
    (step === 2 && goals.length >= 1) ||
    (step === 3 && profile.name && profile.university);

  return (
    <SiteShell>
      <Section className="py-16 md:py-24">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 flex items-center gap-2">
            {steps.map((label, i) => (
              <div key={label} className="flex flex-1 items-center gap-2">
                <div className={cn(
                  "grid h-7 w-7 place-items-center rounded-full border text-[11px] font-medium transition",
                  i < step ? "border-electric bg-electric text-background"
                    : i === step ? "border-electric text-electric"
                    : "border-soft text-muted-foreground",
                )}>
                  {i < step ? <Check className="h-3 w-3" /> : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div className={cn("h-px flex-1 transition", i < step ? "bg-electric" : "bg-white/[0.08]")} />
                )}
              </div>
            ))}
          </div>

          <div className="relative rounded-3xl border border-soft bg-surface/60 p-8 backdrop-blur-xl overflow-hidden">
            <div className="absolute inset-0 bg-aurora opacity-25 pointer-events-none" />
            <div className="relative">
              {step === 0 && (
                <div className="animate-fade-up">
                  <h1 className="text-3xl font-semibold tracking-tight text-gradient">Welcome to Camet.</h1>
                  <p className="mt-2 text-muted-foreground">What brings you here?</p>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {INTENTS.map((it) => {
                      const Icon = it.icon;
                      const active = intent === it.id;
                      return (
                        <button
                          key={it.id}
                          onClick={() => setIntent(it.id)}
                          className={cn(
                            "group flex items-start gap-3 rounded-2xl border p-4 text-left transition hover-lift",
                            active ? "border-electric bg-electric/[0.06]" : "border-soft bg-white/[0.03]",
                          )}
                        >
                          <Icon className={cn("h-5 w-5 mt-0.5", active ? "text-electric" : "text-foreground/70")} />
                          <div>
                            <div className="text-sm font-medium">{it.label}</div>
                            <div className="text-xs text-muted-foreground">{it.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="animate-fade-up">
                  <h2 className="text-2xl font-semibold tracking-tight">Pick your skills</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Choose at least 3. You can edit anytime.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {SKILLS.map((s) => {
                      const active = skills.includes(s);
                      return (
                        <button
                          key={s}
                          onClick={() => setSkills((cur) => active ? cur.filter((x) => x !== s) : [...cur, s])}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs transition",
                            active ? "border-electric bg-electric/[0.1] text-foreground" : "border-soft bg-white/[0.03] text-muted-foreground hover:text-foreground",
                          )}
                        >{active && "✓ "}{s}</button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[11px] text-muted-foreground">Selected: <span className="text-foreground">{skills.length}</span></p>
                </div>
              )}

              {step === 2 && (
                <div className="animate-fade-up">
                  <h2 className="text-2xl font-semibold tracking-tight">What's your goal?</h2>
                  <p className="mt-1 text-sm text-muted-foreground">We'll tune your dashboard around it.</p>
                  <div className="mt-5 grid gap-2">
                    {GOALS.map((g) => {
                      const active = goals.includes(g);
                      return (
                        <button
                          key={g}
                          onClick={() => setGoals((cur) => active ? cur.filter((x) => x !== g) : [...cur, g])}
                          className={cn(
                            "flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition",
                            active ? "border-electric bg-electric/[0.06]" : "border-soft bg-white/[0.03] hover:bg-white/[0.05]",
                          )}
                        >
                          <span>{g}</span>
                          <span className={cn("h-4 w-4 rounded-full border", active ? "border-electric bg-electric" : "border-soft")}>
                            {active && <Check className="h-3 w-3 m-0.5 text-background" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="animate-fade-up">
                  <h2 className="text-2xl font-semibold tracking-tight">Polish your profile</h2>
                  <p className="mt-1 text-sm text-muted-foreground">A real name + campus gets you 3× more views.</p>
                  <div className="mt-5 grid gap-3">
                    <Field label="Full name" value={profile.name} onChange={(v) => setProfile({ ...profile, name: v })} placeholder="Rahul Verma" />
                    <Field label="University" value={profile.university} onChange={(v) => setProfile({ ...profile, university: v })} placeholder="IIT Delhi" />
                    <Field label="Year" value={profile.year} onChange={(v) => setProfile({ ...profile, year: v })} placeholder="3rd year" />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="text-center py-6 animate-fade-up">
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-soft bg-white/[0.05] text-3xl shadow-glow">🎉</div>
                  <h2 className="mt-5 text-3xl font-semibold tracking-tight text-gradient">You're in.</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Your profile is live. Time to make your first move.</p>
                  <div className="mt-6 grid grid-cols-2 gap-2 text-left">
                    <Stat icon={<Sparkles className="h-4 w-4 text-electric" />} label="Reputation" value="Level 1" />
                    <Stat icon={<RocketIcon className="h-4 w-4 text-violet-accent" />} label="Achievements" value="1 unlocked" />
                  </div>
                  <div className="mt-6 flex justify-center gap-2">
                    <PrimaryButton onClick={() => navigate({ to: "/dashboard" })}>Go to dashboard <ArrowRight className="h-3.5 w-3.5" /></PrimaryButton>
                    <GhostButton onClick={() => navigate({ to: "/marketplace" })}>Browse gigs</GhostButton>
                  </div>
                </div>
              )}

              {step < 4 && (
                <div className="mt-8 flex items-center justify-between">
                  <GhostButton onClick={back} disabled={step === 0} className={cn(step === 0 && "opacity-40 cursor-not-allowed")}>Back</GhostButton>
                  <PrimaryButton onClick={next} disabled={!canNext} className={cn(!canNext && "opacity-50 cursor-not-allowed")}>
                    {step === 3 ? "Finish" : "Continue"} <ArrowRight className="h-3.5 w-3.5" />
                  </PrimaryButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-lg border border-soft bg-white/[0.03] px-3 py-2.5 text-sm placeholder:text-muted-foreground outline-none focus:border-electric/60 focus:bg-white/[0.05]" />
    </label>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-soft bg-white/[0.03] p-3">
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}
