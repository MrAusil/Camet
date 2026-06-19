import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, SectionHeader, PrimaryButton, GhostButton } from "@/components/site/Primitives";
import { EmptyState } from "@/components/site/EmptyState";
import { Avatar } from "@/components/site/Identity";
import { Heart, MessageCircle, Share2, Sparkles, Plus, Megaphone, Trophy, CalendarDays, FlaskConical, Briefcase, MessagesSquare, Coffee, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunityPost, CommunityPostKind, Paginated } from "@/types";
import { communityService } from "@/services";
import { useResource } from "@/hooks/useResource";

export const Route = createFileRoute("/community")({
  head: () => ({ meta: [{ title: "Community — Camet" }, { name: "description", content: "Hackathons, internships, research, and student conversations." }] }),
  component: CommunityPage,
});

type Kind = CommunityPostKind | "All";
const TABS: { id: Kind; icon: typeof Megaphone }[] = [
  { id: "All",            icon: Sparkles },
  { id: "Announcements",  icon: Megaphone },
  { id: "Opportunities",  icon: Lightbulb },
  { id: "Hackathons",     icon: Trophy },
  { id: "Events",         icon: CalendarDays },
  { id: "Research",       icon: FlaskConical },
  { id: "Internships",    icon: Briefcase },
  { id: "Discussions",    icon: MessagesSquare },
  { id: "Meetups",        icon: Coffee },
];

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms)) return "";
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function CommunityPage() {
  const [tab, setTab] = useState<Kind>("All");
  const { data, loading, error, refetch } = useResource<Paginated<CommunityPost>>(
    () => communityService.posts(tab === "All" ? {} : { filter: { kind: tab } }),
    [tab],
  );
  const trending = useResource(() => communityService.trendingTags(), []);
  const posts = data?.items ?? [];

  return (
    <SiteShell>
      <Section className="py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <SectionHeader eyebrow="Community" title={<>The campus,<br/>in one feed.</>} description="Find your next hackathon team, research collab, internship, or co-founder." />
          <PrimaryButton><Plus className="h-3.5 w-3.5" /> New post</PrimaryButton>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[220px_1fr_280px] gap-6">
          <aside className="lg:sticky lg:top-20 self-start">
            <div className="rounded-2xl border border-soft bg-surface/60 p-2 backdrop-blur" role="tablist">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60",
                      active ? "bg-white/[0.07] text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]",
                    )}>
                    <Icon className={cn("h-4 w-4", active && "text-electric")} />
                    {t.id}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="space-y-3">
            {loading ? (
              [0,1,2].map((i) => (
                <div key={i} className="rounded-2xl border border-soft bg-surface/40 p-5">
                  <div className="flex items-center gap-3">
                    <div className="skeleton h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-1/3" />
                      <div className="skeleton h-2.5 w-1/4" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-3 w-full" />
                  </div>
                </div>
              ))
            ) : error ? (
              <EmptyState
                icon="⚠️"
                title="Couldn't load posts"
                description="We couldn't reach the community feed right now."
                action={<GhostButton onClick={() => void refetch()}>Retry</GhostButton>}
              />
            ) : posts.length === 0 ? (
              <EmptyState
                icon="🌱"
                title={tab === "All" ? "The feed is just getting started" : `No ${tab.toLowerCase()} yet`}
                description="Be the first to post — share an opportunity, a question, or what you're building."
                action={<PrimaryButton><Plus className="h-3.5 w-3.5" /> New post</PrimaryButton>}
              />
            ) : (
              posts.map((p, i) => (
                <article key={p.id} className="group relative overflow-hidden rounded-2xl border border-soft bg-surface/60 backdrop-blur p-5 hover-lift" style={{ animation: `fade-up .5s ${i * 60}ms both` }}>
                  {p.tag && (
                    <span className="absolute right-4 top-4 rounded-full border border-soft bg-gradient-to-r from-electric/20 to-violet-accent/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-foreground/90">
                      {p.tag}
                    </span>
                  )}
                  <div className="flex items-center gap-3">
                    <Avatar initials={p.authorInitials} size={36} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{p.authorName}</div>
                      <div className="text-[11px] text-muted-foreground">{p.campus} • {timeAgo(p.createdAt)} ago • <span className="text-electric">{p.kind}</span></div>
                    </div>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.excerpt}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    <button className="inline-flex items-center gap-1 hover:text-foreground" aria-label={`${p.reactionCount} reactions`}><Heart className="h-3.5 w-3.5" /> {p.reactionCount}</button>
                    <button className="inline-flex items-center gap-1 hover:text-foreground" aria-label={`${p.commentCount} comments`}><MessageCircle className="h-3.5 w-3.5" /> {p.commentCount}</button>
                    <button className="inline-flex items-center gap-1 hover:text-foreground" aria-label="Share post"><Share2 className="h-3.5 w-3.5" /> Share</button>
                  </div>
                </article>
              ))
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-soft bg-surface/60 p-4 backdrop-blur">
              <div className="text-xs text-muted-foreground">Trending</div>
              {trending.loading ? (
                <div className="mt-3 space-y-2">
                  {[0,1,2,3].map((i) => <div key={i} className="skeleton h-3 w-full" />)}
                </div>
              ) : (trending.data && trending.data.length > 0) ? (
                <ul className="mt-2 space-y-2 text-sm">
                  {trending.data.map((t) => (
                    <li key={t.tag} className="flex justify-between"><span>#{t.tag}</span><span className="text-muted-foreground">{t.count}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">Trending tags will appear once the feed is active.</p>
              )}
            </div>
            <div className="rounded-2xl border border-soft bg-gradient-to-br from-electric/10 to-violet-accent/10 p-5">
              <div className="text-xs text-electric">Camet Spotlight</div>
              <p className="mt-2 text-sm text-muted-foreground">Editorial picks and campus wins will show up here as the platform grows.</p>
            </div>
          </aside>
        </div>
      </Section>
    </SiteShell>
  );
}
