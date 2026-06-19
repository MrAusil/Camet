import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, GhostButton, PrimaryButton } from "@/components/site/Primitives";
import { EmptyState } from "@/components/site/EmptyState";
import { Avatar, CampusBadge, VerificationBadges, ReputationMeter, TrustScore } from "@/components/site/Identity";
import { AchievementGrid } from "@/components/site/Achievements";
import { ExternalLink, Github, Globe, Linkedin, MessageSquare, Share2, Sparkles, Twitter } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { usersService, reviewsService, achievementsService } from "@/services";
import { useResource } from "@/hooks/useResource";
import type { User } from "@/types";

export const Route = createFileRoute("/u/$handle")({
  head: ({ params }) => ({
    meta: [
      { title: `@${params.handle} — Camet` },
      { name: "description", content: `Public profile of @${params.handle} on Camet.` },
      { property: "og:title", content: `@${params.handle} on Camet` },
      { property: "og:description", content: "Campus portfolio, gigs, and achievements." },
    ],
  }),
  component: ProfilePage,
});

const TABS = ["About", "Portfolio", "Case studies", "Reviews", "Achievements"] as const;

function ProfilePage() {
  const { handle } = Route.useParams();
  const { data: user, loading, error, refetch } = useResource<User>(
    () => usersService.byHandle(handle),
    [handle],
  );
  const reviews = useResource(() => reviewsService.forUser(handle), [handle]);
  const achievements = useResource(() => achievementsService.forCurrentUser(), [handle]);
  const [tab, setTab] = useState<(typeof TABS)[number]>("About");

  if (loading) {
    return (
      <SiteShell>
        <Section className="py-10 md:py-14">
          <div className="space-y-4" aria-busy="true">
            <div className="skeleton h-56 w-full rounded-3xl" />
            <div className="skeleton h-40 w-full rounded-2xl" />
          </div>
        </Section>
      </SiteShell>
    );
  }

  if (error || !user) {
    return (
      <SiteShell>
        <Section className="py-16">
          <EmptyState
            icon="👤"
            title={`@${handle} not found`}
            description="This profile doesn't exist yet, or it may be private."
            action={<Link to="/talent"><PrimaryButton>Discover talent</PrimaryButton></Link>}
            secondary={error ? <GhostButton onClick={() => void refetch()}>Retry</GhostButton> : undefined}
          />
        </Section>
      </SiteShell>
    );
  }

  const p = user.profile;

  return (
    <SiteShell>
      <Section className="py-10 md:py-14">
        <div className="relative overflow-hidden rounded-3xl border border-soft">
          <div className="h-40 md:h-56 bg-aurora" />
          <div className="px-6 md:px-8 pb-8 -mt-12">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="rounded-3xl border-4 border-background bg-background"><Avatar initials={p.initials} size={88} ring /></div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{p.name}</h1>
                  <div className="mt-1 text-sm text-muted-foreground">@{p.handle} • camet.com/u/{p.handle}</div>
                  <div className="mt-3"><CampusBadge user={p} /></div>
                </div>
              </div>
              <div className="flex gap-2">
                <GhostButton><Share2 className="h-3.5 w-3.5" /> Share</GhostButton>
                <PrimaryButton><MessageSquare className="h-3.5 w-3.5" /> Hire {p.name.split(" ")[0]}</PrimaryButton>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2"><VerificationBadges items={user.verifications} /></div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <div>
            <div className="sticky top-16 z-10 -mx-1 mb-5 flex gap-1 overflow-x-auto rounded-xl border border-soft bg-background/80 backdrop-blur px-1 py-1" role="tablist">
              {TABS.map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                  className={cn("rounded-lg px-3 py-1.5 text-xs whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60",
                    tab === t ? "bg-white/[0.08] text-foreground" : "text-muted-foreground hover:text-foreground")}>{t}</button>
              ))}
            </div>

            {tab === "About" && (
              <div className="space-y-5 animate-fade-up">
                <div className="rounded-2xl border border-soft bg-surface/60 p-6 backdrop-blur">
                  <h3 className="text-sm font-semibold">About</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.bio || "No bio yet."}</p>
                </div>
                <div className="rounded-2xl border border-soft bg-surface/60 p-6 backdrop-blur">
                  <h3 className="text-sm font-semibold">Skills</h3>
                  {p.skills.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">No skills listed yet.</p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.skills.map((s) => (
                        <span key={s} className="rounded-full border border-soft bg-white/[0.04] px-2.5 py-1 text-xs">{s}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "Portfolio" && (
              <EmptyState
                icon="🎨"
                title="No portfolio items yet"
                description={`${p.name.split(" ")[0]} hasn't published portfolio work to Camet.`}
              />
            )}

            {tab === "Case studies" && (
              <EmptyState
                icon="📐"
                title="No case studies yet"
                description="Case studies will appear here once published."
              />
            )}

            {tab === "Reviews" && (
              reviews.loading ? (
                <div className="space-y-3" aria-busy="true">{[0,1,2].map((i) => <div key={i} className="skeleton h-24 w-full rounded-2xl" />)}</div>
              ) : (reviews.data && reviews.data.length > 0) ? (
                <div className="space-y-3 animate-fade-up">
                  {reviews.data.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-soft bg-surface/60 p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2"><Avatar initials={r.authorInitials} size={28} /><span className="text-sm">{r.authorName}</span></div>
                        <span className="text-xs text-[oklch(0.82_0.17_80)]" aria-label={`${r.rating} of 5 stars`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">"{r.body}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon="⭐" title="No reviews yet" description="Reviews from completed orders will show up here." />
              )
            )}

            {tab === "Achievements" && (
              achievements.loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" aria-busy="true">{[0,1,2,3].map((i) => <div key={i} className="skeleton h-40 w-full rounded-2xl" />)}</div>
              ) : (
                <div className="animate-fade-up"><AchievementGrid items={achievements.data ?? []} /></div>
              )
            )}
          </div>

          <aside className="space-y-4">
            <ReputationMeter user={user} />
            <TrustScore user={user} />
            <div className="rounded-2xl border border-soft bg-surface/60 p-5 backdrop-blur">
              <div className="text-xs text-muted-foreground">Socials</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <a className="flex items-center justify-center gap-1.5 rounded-lg border border-soft bg-white/[0.03] py-2 hover:bg-white/[0.06]" href={p.socials?.github ?? "#"} aria-label="GitHub"><Github className="h-3.5 w-3.5" /> GitHub</a>
                <a className="flex items-center justify-center gap-1.5 rounded-lg border border-soft bg-white/[0.03] py-2 hover:bg-white/[0.06]" href={p.socials?.twitter ?? "#"} aria-label="Twitter"><Twitter className="h-3.5 w-3.5" /> X</a>
                <a className="flex items-center justify-center gap-1.5 rounded-lg border border-soft bg-white/[0.03] py-2 hover:bg-white/[0.06]" href={p.socials?.linkedin ?? "#"} aria-label="LinkedIn"><Linkedin className="h-3.5 w-3.5" /> In</a>
              </div>
            </div>
            <div className="rounded-2xl border border-soft bg-gradient-to-br from-electric/10 to-violet-accent/10 p-5">
              <div className="text-xs text-electric inline-flex items-center gap-1.5"><Sparkles className="h-3 w-3" /> Powered by Camet AI</div>
              <p className="mt-2 text-sm">AI insights about {p.name.split(" ")[0]} will appear here as activity accrues. <ExternalLink className="inline h-3 w-3" /></p>
            </div>
          </aside>
        </div>
      </Section>
    </SiteShell>
  );
}
