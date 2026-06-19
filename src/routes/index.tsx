import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, Compass, GraduationCap, LineChart, MessagesSquare, Rocket, ShieldCheck, Star, Trophy, Wallet, Search, Zap, Code2, Palette, Camera, PenLine, Video, BookOpen } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { AuroraBackground } from "@/components/site/Background";
import { Card, EyebrowChip, GhostButton, KBD, PrimaryButton, Section, SectionHeader, StatNumber } from "@/components/site/Primitives";
import { GigCard, sampleGigs } from "@/components/site/GigCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Camet - The Campus Talent Marketplace" },
      { name: "description", content: "Connect, hire, earn, and build opportunities across university communities." },
      { property: "og:title", content: "Camet - The Campus Talent Marketplace" },
      { property: "og:description", content: "Connect, hire, earn, and build opportunities across university communities." },
    ],
  }),
  component: LandingPage,
});

const categories = [
  { icon: Code2, label: "Web Development" },
  { icon: Palette, label: "UI/UX Design" },
  { icon: Video, label: "Video Editing" },
  { icon: Camera, label: "Photography" },
  { icon: PenLine, label: "Content Writing" },
  { icon: BookOpen, label: "Tutoring" },
];

const features = [
  { icon: Briefcase, title: "Find paid work", desc: "Browse hundreds of gigs from startups, founders, and student teams across campuses." },
  { icon: Compass, title: "Hire vetted talent", desc: "Every student is verified by their college email and built reputation." },
  { icon: Rocket, title: "Join startup projects", desc: "Apply to early-stage teams looking for co-founders, designers, and engineers." },
  { icon: LineChart, title: "Track your earnings", desc: "A founder-grade dashboard with revenue, growth, and delivery analytics." },
  { icon: ShieldCheck, title: "Build your portfolio", desc: "Every shipped project becomes a permanent, verifiable credential." },
  { icon: Trophy, title: "Earn reputation", desc: "Level up from Explorer to Legend on the Camet leaderboard." },
];

const colleges = ["MIT", "Stanford", "Harvard", "IIT Bombay", "BITS Pilani", "Oxford", "ETH Zürich", "NUS", "UCLA", "Cambridge", "Carnegie Mellon", "Toronto"];

function LandingPage() {
  return (
    <SiteShell>
      <Hero />
      <LogosStrip />
      <StatsSection />
      <FeaturesSection />
      <MarketplaceSection />
      <ReputationSection />
      <StartupsSection />
      <DashboardPreview />
      <CTASection />
    </SiteShell>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <AuroraBackground />
      <div className="mx-auto max-w-7xl px-5 pt-24 md:pt-32 pb-24 md:pb-40">
        <div className="flex flex-col items-center text-center animate-fade-up">
          <EyebrowChip>Live across 120+ campuses · Season 02</EyebrowChip>
          <h1 className="mt-7 text-5xl md:text-7xl lg:text-[88px] font-semibold tracking-[-0.035em] leading-[0.98] text-gradient max-w-5xl">
            Earn, build, and grow
            <br />
            <span className="text-gradient-brand">on campus.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed">
            Camet connects talented students with paid work, startup teams, and creative
            collaborators inside their own college ecosystem.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/gigs/new">
              <PrimaryButton>
                Start earning <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </PrimaryButton>
            </Link>
            <Link to="/talent">
              <GhostButton>Hire talent</GhostButton>
            </Link>
          </div>
          <div className="mt-5 text-xs text-muted-foreground flex items-center gap-2">
            <span>Free to join · No platform fee for the first 3 gigs</span>
          </div>

          {/* Hero search */}
          <div className="mt-14 w-full max-w-3xl">
            <div className="group relative rounded-2xl glass-strong p-2 shadow-glow">
              <div className="flex items-center gap-3 rounded-xl bg-background/60 px-4 py-3 border border-soft">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  placeholder='Try "Next.js landing page" or "video editor at Stanford"'
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <div className="hidden sm:flex items-center gap-1">
                  <KBD>⌘</KBD><KBD>K</KBD>
                </div>
                <button className="rounded-lg bg-foreground text-background text-xs font-medium px-3 py-1.5">Search</button>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {categories.map((c) => (
                <Link key={c.label} to="/marketplace" className="inline-flex items-center gap-1.5 rounded-full border border-soft bg-surface/60 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-white/15 transition">
                  <c.icon className="h-3 w-3" /> {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LogosStrip() {
  return (
    <div className="relative border-y border-soft py-10 overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
      <div className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-6">
        Students from world-class campuses build on Camet
      </div>
      <div className="flex animate-marquee gap-12 whitespace-nowrap">
        {[...colleges, ...colleges].map((c, i) => (
          <span key={i} className="text-lg md:text-xl font-semibold text-muted-foreground/60 tracking-tight">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function StatsSection() {
  return (
    <Section className="py-20 md:py-24">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatNumber value="48,200+" label="Active students" />
        <StatNumber value="12,800" label="Projects shipped" />
        <StatNumber value="$3.6M" label="Earned on platform" />
        <StatNumber value="120+" label="Campuses" />
      </div>
    </Section>
  );
}

function FeaturesSection() {
  return (
    <Section>
      <SectionHeader
        eyebrow="Built for student builders"
        title={<>Everything you need to <span className="text-gradient-brand">turn skills into income.</span></>}
        description="Camet is more than a marketplace — it's a full operating system for the student creator economy."
      />
      <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f) => (
          <Card key={f.title}>
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-soft bg-white/[0.04]">
                <f.icon className="h-4 w-4 text-electric" />
              </div>
              <h3 className="text-base font-medium">{f.title}</h3>
            </div>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function MarketplaceSection() {
  return (
    <Section>
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <SectionHeader
          eyebrow="Marketplace"
          title={<>Real gigs from <span className="text-gradient-brand">real students.</span></>}
          description="From landing pages to brand identities, browse hand-picked services delivered by verified campus talent."
        />
        <Link to="/marketplace">
          <GhostButton>Browse all gigs <ArrowRight className="h-3.5 w-3.5" /></GhostButton>
        </Link>
      </div>
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {sampleGigs.slice(0, 8).map((g) => (
          <GigCard key={g.id} gig={g} />
        ))}
      </div>
    </Section>
  );
}

const levels = [
  { name: "Explorer", color: "oklch(0.7 0.13 220)", desc: "Your first 3 gigs" },
  { name: "Builder", color: "oklch(0.72 0.17 160)", desc: "10+ deliveries" },
  { name: "Creator", color: "oklch(0.82 0.17 80)", desc: "50+ orders · 4.8 rating" },
  { name: "Innovator", color: "oklch(0.66 0.24 295)", desc: "Mentor 5+ students" },
  { name: "Legend", color: "oklch(0.72 0.19 250)", desc: "Top 1% on campus" },
];

function ReputationSection() {
  return (
    <Section>
      <SectionHeader
        eyebrow="Campus reputation"
        title={<>Every project is a <span className="text-gradient-brand">credential.</span></>}
        description="Climb from Explorer to Legend. Your reputation follows you across campuses, classes, and careers."
        align="center"
      />
      <div className="mt-14 grid grid-cols-2 md:grid-cols-5 gap-4">
        {levels.map((l, i) => (
          <div key={l.name} className="group relative rounded-2xl border border-soft bg-surface/60 p-6 text-center hover-lift">
            <div className="relative mx-auto h-20 w-20">
              <div className="absolute inset-0 rounded-full blur-xl opacity-60 animate-pulse-glow"
                   style={{ background: `radial-gradient(closest-side, ${l.color}, transparent)` }} />
              <div className="absolute inset-2 rounded-full border border-white/15"
                   style={{ background: `linear-gradient(135deg, ${l.color}, oklch(0.2 0.02 265))` }} />
              <div className="absolute inset-0 grid place-items-center text-sm font-semibold">
                0{i + 1}
              </div>
            </div>
            <div className="mt-5 text-sm font-medium">{l.name}</div>
            <div className="mt-1 text-[11px] text-muted-foreground">{l.desc}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

const startups = [
  { name: "Helix", stage: "Pre-seed", team: 4, skills: ["React", "Rust", "ML"], color: "oklch(0.55 0.18 250)" },
  { name: "Northwind", stage: "Seed", team: 9, skills: ["iOS", "Design"], color: "oklch(0.6 0.22 295)" },
  { name: "Studyloop", stage: "Idea", team: 2, skills: ["Next.js", "Marketing"], color: "oklch(0.65 0.17 160)" },
  { name: "Orbital", stage: "Series A", team: 22, skills: ["Backend", "DevOps"], color: "oklch(0.7 0.18 80)" },
];

function StartupsSection() {
  return (
    <Section>
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <SectionHeader
            eyebrow="Startup projects · Camet exclusive"
            title={<>Join a team. Build the future <span className="text-gradient-brand">before graduation.</span></>}
            description="Apply to early-stage startups, research projects, and hackathon teams looking for student co-founders, engineers, and designers."
          />
          <div className="mt-7 flex gap-3">
            <Link to="/startups"><PrimaryButton>Explore projects <ArrowRight className="h-3.5 w-3.5" /></PrimaryButton></Link>
            <Link to="/gigs/new"><GhostButton>Post a project</GhostButton></Link>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {startups.map((s) => (
            <Card key={s.name}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg" style={{ background: `linear-gradient(135deg, ${s.color}, oklch(0.2 0.02 265))` }} />
                  <div>
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className="text-[11px] text-muted-foreground">{s.team} teammates · {s.stage}</div>
                  </div>
                </div>
                <Zap className="h-4 w-4 text-electric" />
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.skills.map((sk) => (
                  <span key={sk} className="rounded-md border border-soft bg-white/[0.04] px-2 py-0.5 text-[11px] text-muted-foreground">{sk}</span>
                ))}
              </div>
              <button className="mt-5 w-full rounded-lg border border-soft bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium py-2 transition">Apply →</button>
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}

function DashboardPreview() {
  return (
    <Section>
      <SectionHeader
        eyebrow="Freelancer workspace"
        title={<>A dashboard that feels like <span className="text-gradient-brand">a founder's cockpit.</span></>}
        description="Track revenue, manage orders, and ship faster. Built with the polish of Linear and the depth of Stripe."
        align="center"
      />
      <div className="mt-14 relative rounded-3xl border border-soft glass-strong p-3 shadow-glow">
        <div className="rounded-2xl border border-soft bg-background/80 overflow-hidden">
          {/* fake topbar */}
          <div className="flex items-center justify-between border-b border-soft px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
              <span className="ml-3 text-xs text-muted-foreground">camet.app/dashboard</span>
            </div>
            <div className="text-[11px] text-muted-foreground">Aarav K. · IIT Bombay</div>
          </div>
          <div className="grid grid-cols-12">
            <div className="hidden md:flex col-span-2 border-r border-soft p-4 flex-col gap-1 text-xs text-muted-foreground">
              {["Overview","Orders","Messages","Portfolio","Earnings","Analytics","Settings"].map((i,n) => (
                <div key={i} className={`rounded-md px-2.5 py-1.5 ${n===0 ? "bg-white/[0.06] text-foreground" : "hover:bg-white/[0.04]"}`}>{i}</div>
              ))}
            </div>
            <div className="col-span-12 md:col-span-10 p-5 md:p-6 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { l: "Revenue", v: "$12,480", d: "+18%" },
                  { l: "Active orders", v: "7", d: "+2" },
                  { l: "Rating", v: "4.92", d: "127 reviews" },
                  { l: "Response", v: "1h 12m", d: "-22m" },
                ].map((k) => (
                  <div key={k.l} className="rounded-xl border border-soft bg-surface/60 p-4">
                    <div className="text-[11px] text-muted-foreground">{k.l}</div>
                    <div className="mt-1.5 text-xl font-semibold tracking-tight">{k.v}</div>
                    <div className="mt-0.5 text-[11px] text-success">{k.d}</div>
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="md:col-span-2 rounded-xl border border-soft bg-surface/60 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Revenue</div>
                      <div className="text-[11px] text-muted-foreground">Last 30 days</div>
                    </div>
                    <div className="flex gap-1">
                      {["7d","30d","All"].map((t,i)=>(
                        <span key={t} className={`text-[10px] rounded px-2 py-0.5 ${i===1?"bg-white/[0.08] text-foreground":"text-muted-foreground"}`}>{t}</span>
                      ))}
                    </div>
                  </div>
                  <RevenueChart />
                </div>
                <div className="rounded-xl border border-soft bg-surface/60 p-5">
                  <div className="text-sm font-medium">Recent activity</div>
                  <ul className="mt-4 space-y-3 text-[12px]">
                    {[
                      { t: "Order #2189 delivered", c: "Mei L. · 2m ago", i: <Star className="h-3 w-3 text-warning"/> },
                      { t: "New 5★ review from Diego P.", c: "1h ago", i: <Star className="h-3 w-3 text-warning"/> },
                      { t: "Payment received · $240", c: "3h ago", i: <Wallet className="h-3 w-3 text-success"/> },
                      { t: "Message from Sara M.", c: "Today, 09:14", i: <MessagesSquare className="h-3 w-3 text-electric"/> },
                    ].map((a,i)=>(
                      <li key={i} className="flex items-start gap-2.5">
                        <div className="mt-0.5 grid h-6 w-6 place-items-center rounded-md border border-soft bg-white/[0.04]">{a.i}</div>
                        <div>
                          <div className="text-foreground/90">{a.t}</div>
                          <div className="text-muted-foreground">{a.c}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function RevenueChart() {
  const points = [12, 18, 14, 24, 22, 30, 28, 36, 32, 40, 38, 52, 48, 58, 62, 70];
  const max = 80;
  const w = 100, h = 36;
  const step = w / (points.length - 1);
  const path = points.map((p,i)=>`${i===0?"M":"L"} ${i*step} ${h - (p/max)*h}`).join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-6 w-full h-32" preserveAspectRatio="none">
      <defs>
        <linearGradient id="rev" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.72 0.19 250)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="oklch(0.72 0.19 250)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#rev)" />
      <path d={path} fill="none" stroke="oklch(0.78 0.18 250)" strokeWidth="0.6" />
    </svg>
  );
}

function CTASection() {
  return (
    <Section>
      <div className="relative overflow-hidden rounded-3xl border border-soft glass-strong p-10 md:p-16 text-center">
        <div aria-hidden className="absolute inset-0 -z-10 bg-aurora opacity-70" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-20 mask-fade-b" />
        <GraduationCap className="mx-auto h-8 w-8 text-electric" />
        <h2 className="mt-6 text-3xl md:text-5xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Your campus. Your career.
          <br /><span className="text-gradient-brand">Start now.</span>
        </h2>
        <p className="mt-5 max-w-xl mx-auto text-muted-foreground">
          Join 48,000+ students already earning, building, and collaborating on Camet.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/gigs/new"><PrimaryButton>Create your first gig <ArrowRight className="h-3.5 w-3.5" /></PrimaryButton></Link>
          <Link to="/talent"><GhostButton>Discover talent</GhostButton></Link>
        </div>
      </div>
    </Section>
  );
}
