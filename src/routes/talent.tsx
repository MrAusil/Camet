import { createFileRoute } from "@tanstack/react-router";
import { Search, Star, MapPin, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, Card } from "@/components/site/Primitives";

export const Route = createFileRoute("/talent")({
  head: () => ({
    meta: [
      { title: "Discover Talent — Camet" },
      { name: "description", content: "Find verified student talent across campuses." },
    ],
  }),
  component: TalentPage,
});

const talents = [
  { name: "Aarav Kapoor", role: "Full-stack Engineer", college: "IIT Bombay", rating: 4.9, gigs: 38, skills: ["React","Rust","Postgres"], color: "oklch(0.55 0.18 250)", h: "tall" },
  { name: "Sara Martín", role: "Product Designer", college: "Stanford", rating: 5.0, gigs: 22, skills: ["Figma","Webflow"], color: "oklch(0.55 0.22 295)", h: "short" },
  { name: "Diego Pereira", role: "Motion Designer", college: "NYU", rating: 4.8, gigs: 41, skills: ["AE","Cinema 4D"], color: "oklch(0.55 0.2 25)", h: "med" },
  { name: "Mei Lin", role: "Brand Photographer", college: "UCLA", rating: 4.9, gigs: 17, skills: ["Photo","Lightroom"], color: "oklch(0.55 0.17 160)", h: "tall" },
  { name: "Noah Wright", role: "SEO Writer", college: "Cambridge", rating: 4.7, gigs: 64, skills: ["SEO","Long-form"], color: "oklch(0.55 0.17 80)", h: "med" },
  { name: "Priya Rao", role: "ML Tutor", college: "BITS Pilani", rating: 4.9, gigs: 51, skills: ["PyTorch","DSA"], color: "oklch(0.6 0.18 200)", h: "short" },
  { name: "Leo Hofer", role: "Mobile Engineer", college: "ETH Zürich", rating: 4.8, gigs: 19, skills: ["Swift","RN"], color: "oklch(0.55 0.18 260)", h: "tall" },
  { name: "Ava Thompson", role: "Brand Designer", college: "RISD", rating: 5.0, gigs: 12, skills: ["Identity","Type"], color: "oklch(0.6 0.22 320)", h: "med" },
];

const filterGroups = [
  { label: "Skill", opts: ["React","Figma","Python","After Effects","Rust"] },
  { label: "College", opts: ["MIT","Stanford","IIT Bombay","UCLA"] },
  { label: "Category", opts: ["Engineering","Design","Video","Writing"] },
  { label: "Rating", opts: ["4.9+","4.5+","4.0+"] },
  { label: "Availability", opts: ["Now","This week","Next week"] },
];

function TalentPage() {
  return (
    <SiteShell>
      <Section className="pt-16 pb-10">
        <EyebrowChip>Discover talent</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-6xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Find the <span className="text-gradient-brand">right student</span><br/>for any project.
        </h1>

        <div className="mt-10 rounded-2xl glass-strong p-2 shadow-glow">
          <div className="flex items-center gap-3 rounded-xl bg-background/60 px-4 py-3 border border-soft">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input placeholder='Try "Figma designer at Stanford"' className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            <Sparkles className="h-4 w-4 text-electric" />
          </div>
        </div>
      </Section>

      <Section className="py-6 grid lg:grid-cols-[260px_1fr] gap-8">
        <aside className="space-y-6">
          {filterGroups.map((g) => (
            <div key={g.label}>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{g.label}</div>
              <div className="mt-3 space-y-2">
                {g.opts.map((o) => (
                  <label key={o} className="flex items-center gap-2 text-sm text-foreground/85">
                    <input type="checkbox" className="h-3.5 w-3.5 rounded border-soft bg-transparent accent-[color:oklch(0.72_0.19_250)]" />
                    {o}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </aside>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
          {talents.map((t) => (
            <div key={t.name} className="mb-5 break-inside-avoid">
              <Card className="p-0">
                <div className={`relative w-full ${t.h === "tall" ? "h-56" : t.h === "med" ? "h-44" : "h-36"}`}>
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${t.color}, oklch(0.18 0.02 265))` }} />
                  <div className="absolute inset-0 bg-dotgrid opacity-30" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="rounded-full bg-black/40 backdrop-blur border border-white/10 px-2 py-0.5 text-[10px] text-white/90 flex items-center gap-1">
                      <MapPin className="h-2.5 w-2.5"/> {t.college}
                    </span>
                    <span className="rounded-full bg-black/40 backdrop-blur border border-white/10 px-2 py-0.5 text-[10px] text-white/90 flex items-center gap-1">
                      <Star className="h-2.5 w-2.5 fill-warning text-warning"/> {t.rating}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role} · {t.gigs} gigs</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.skills.map((s) => (
                      <span key={s} className="rounded-md border border-soft bg-white/[0.04] px-2 py-0.5 text-[10.5px] text-muted-foreground">{s}</span>
                    ))}
                  </div>
                  <button className="mt-4 w-full rounded-lg border border-soft bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium py-2 transition">View profile →</button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </Section>
    </SiteShell>
  );
}
