import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, EyebrowChip, GhostButton } from "@/components/site/Primitives";
import { GigCard, sampleGigs } from "@/components/site/GigCard";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Marketplace — Camet" },
      { name: "description", content: "Browse hundreds of services from verified campus talent." },
    ],
  }),
  component: MarketplacePage,
});

const categories = ["All", "Web Development", "UI/UX Design", "Video Editing", "Photography", "Content Writing", "Tutoring", "Music", "Marketing"];
const allGigs = [...sampleGigs, ...sampleGigs].map((g, i) => ({ ...g, id: `${g.id}-${i}` }));

function MarketplacePage() {
  return (
    <SiteShell>
      <Section className="pt-16 pb-10">
        <EyebrowChip>Marketplace</EyebrowChip>
        <h1 className="mt-5 text-4xl md:text-6xl font-semibold tracking-tight text-gradient leading-[1.05]">
          Real services from <span className="text-gradient-brand">real students.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          From landing pages to brand identities — explore verified campus talent across categories.
        </p>

        <div className="mt-10 flex items-center gap-2 rounded-2xl glass p-2">
          <div className="flex flex-1 items-center gap-3 px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground py-2.5" placeholder="Search gigs, skills, colleges…" />
          </div>
          <GhostButton><SlidersHorizontal className="h-3.5 w-3.5"/> Filters</GhostButton>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c, i) => (
            <button key={c} className={`rounded-full border border-soft px-3.5 py-1.5 text-xs transition ${i===0 ? "bg-white/[0.08] text-foreground" : "bg-surface/60 text-muted-foreground hover:text-foreground hover:border-white/15"}`}>
              {c}
            </button>
          ))}
        </div>
      </Section>

      <Section className="py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {allGigs.map((g) => <GigCard key={g.id} gig={g} />)}
        </div>
        <div className="mt-12 text-center">
          <Link to="/marketplace"><GhostButton>Load more</GhostButton></Link>
        </div>
      </Section>
    </SiteShell>
  );
}
