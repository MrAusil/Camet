import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader } from "@/components/site/PageHeader";
import { Card, Section, GhostButton } from "@/components/site/Primitives";
import { EmptyState } from "@/components/site/EmptyState";
import { COLLECTIONS } from "@/lib/market-data";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/collections")({
  head: () => ({ meta: [{ title: "Collections — Camet" }] }),
  component: Collections,
});

function Collections() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Curated" title="Hand-picked collections." description="Editorial picks of the best talent on campus, refreshed weekly." />
      <Section className="!py-12">
        {COLLECTIONS.length === 0 ? (
          <EmptyState
            icon="📚"
            title="Collections are being curated"
            description="Our editorial team is putting together the first round of campus collections. Check back soon."
            action={<Link to="/talent"><GhostButton>Browse all talent</GhostButton></Link>}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {COLLECTIONS.map(c => (
              <Link key={c.id} to="/talent">
                <Card className="!p-0 overflow-hidden hover-lift">
                  <div className="relative aspect-[4/3]" style={{ background: `linear-gradient(135deg, ${c.accent}, oklch(0.18 0.02 265))` }}>
                    <div className="absolute inset-0 bg-dotgrid opacity-30" />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-muted-foreground">{c.curator}</div>
                    <div className="mt-1 text-lg font-semibold">{c.title}</div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{c.count} freelancers</span>
                      <span className="flex items-center gap-1 text-electric">Explore <ArrowRight className="h-3 w-3" /></span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </Section>
    </SiteShell>
  );
}
