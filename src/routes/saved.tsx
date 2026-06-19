import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Primitives";
import { GigCard, sampleGigs } from "@/components/site/GigCard";
import { useState } from "react";

export const Route = createFileRoute("/saved")({
  head: () => ({ meta: [{ title: "Saved — Camet" }] }),
  component: Saved,
});

function Saved() {
  const [tab, setTab] = useState<"services" | "freelancers" | "recent">("services");
  return (
    <SiteShell>
      <PageHeader eyebrow="Your library" title="Saved & recently viewed" description="Everything you bookmarked, in one place." />
      <Section className="!py-12 space-y-6">
        <div className="flex gap-2 border-b border-soft pb-3">
          {[
            { k: "services", l: "Saved services" },
            { k: "freelancers", l: "Favorite freelancers" },
            { k: "recent", l: "Recently viewed" },
          ].map(t => (
            <button key={t.k} onClick={() => setTab(t.k as typeof tab)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${tab === t.k ? "bg-foreground text-background" : "border border-soft text-muted-foreground hover:text-foreground"}`}>{t.l}</button>
          ))}
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sampleGigs.slice(0, tab === "services" ? 8 : tab === "recent" ? 6 : 4).map(g => <GigCard key={g.id} gig={g} />)}
        </div>
      </Section>
    </SiteShell>
  );
}
