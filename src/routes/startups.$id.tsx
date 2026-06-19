import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, PrimaryButton, GhostButton } from "@/components/site/Primitives";
import { EmptyState } from "@/components/site/EmptyState";
import { Avatar } from "@/components/site/Identity";
import { TrendingUp, Users, DollarSign, Rocket, Check, Loader2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { startupsService } from "@/services";
import { useResource } from "@/hooks/useResource";
import type { Startup } from "@/types";

export const Route = createFileRoute("/startups/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Startup — Camet` },
      { name: "description", content: `Startup profile ${params.id} on Camet.` },
    ],
  }),
  component: StartupDetailPage,
});

function StartupDetailPage() {
  const { id } = Route.useParams();
  const { data: s, loading, error, refetch } = useResource<Startup>(
    () => startupsService.byId(id),
    [id],
  );

  return (
    <SiteShell>
      <Section className="py-10 md:py-14">
        {loading ? (
          <div className="space-y-4" aria-busy="true">
            <div className="skeleton h-64 w-full rounded-3xl" />
            <div className="skeleton h-40 w-full rounded-2xl" />
            <div className="skeleton h-40 w-full rounded-2xl" />
          </div>
        ) : error || !s ? (
          <EmptyState
            icon="🚀"
            title="Startup not found"
            description="This startup profile isn't available yet. Browse all student startups instead."
            action={<Link to="/startups"><PrimaryButton>Browse startups</PrimaryButton></Link>}
            secondary={error ? <GhostButton onClick={() => void refetch()}>Retry</GhostButton> : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-3xl border border-soft bg-surface/60 p-8 backdrop-blur">
                <div className="absolute inset-0 bg-aurora opacity-30" />
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-soft bg-white/[0.04] px-2.5 py-1 text-[11px] text-electric">
                      <Rocket className="h-3 w-3" /> {s.stage}
                    </div>
                    <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-gradient">{s.name}</h1>
                    <p className="mt-2 text-muted-foreground">{s.tagline}</p>
                  </div>
                  <div className="flex gap-2">
                    <GhostButton>Follow</GhostButton>
                    <PrimaryButton>Apply to team</PrimaryButton>
                  </div>
                </div>
                <div className="relative mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Metric icon={<DollarSign className="h-3.5 w-3.5" />} label="Raised" value={s.raised ?? "—"} />
                  <Metric icon={<TrendingUp className="h-3.5 w-3.5" />} label="MRR" value={s.mrr ?? "—"} />
                  <Metric icon={<TrendingUp className="h-3.5 w-3.5" />} label="Growth" value={s.growth ?? "—"} />
                  <Metric icon={<Users className="h-3.5 w-3.5" />} label="Team" value={`${s.team} people`} />
                </div>
              </div>

              <div className="rounded-2xl border border-soft bg-surface/60 p-6 backdrop-blur">
                <h3 className="text-sm font-semibold">Roadmap</h3>
                {s.roadmap.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">No roadmap published yet.</p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {s.roadmap.map((r) => (
                      <li key={r.quarter} className="flex items-start gap-3">
                        <span className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-full border",
                          r.status === "Done" && "border-[oklch(0.72_0.17_160)] bg-[oklch(0.72_0.17_160/0.15)] text-[oklch(0.85_0.17_160)]",
                          r.status === "Doing" && "border-electric bg-electric/15 text-electric",
                          r.status === "Next" && "border-soft text-muted-foreground",
                        )}>
                          {r.status === "Done" ? <Check className="h-3.5 w-3.5" /> :
                           r.status === "Doing" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> :
                           <ChevronRight className="h-3.5 w-3.5" />}
                        </span>
                        <div>
                          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.quarter}</div>
                          <div className="text-sm">{r.goal}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="rounded-2xl border border-soft bg-surface/60 p-6 backdrop-blur">
                <h3 className="text-sm font-semibold">Open positions</h3>
                {s.positions.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">No open positions right now. Follow to be notified.</p>
                ) : (
                  <div className="mt-3 grid gap-2">
                    {s.positions.map((p) => (
                      <div key={p.id} className="flex items-center justify-between rounded-xl border border-soft bg-white/[0.03] px-4 py-3">
                        <div>
                          <div className="text-sm font-medium">{p.role}</div>
                          <div className="text-[11px] text-muted-foreground">{p.type}</div>
                        </div>
                        <PrimaryButton>Apply</PrimaryButton>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-soft bg-surface/60 p-6 backdrop-blur">
                <h3 className="text-sm font-semibold">Updates</h3>
                {s.updates.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">No updates posted yet.</p>
                ) : (
                  <div className="mt-3 divide-y divide-white/[0.05]">
                    {s.updates.map((u) => (
                      <div key={u.id} className="py-3">
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{u.date}</div>
                        <div className="text-sm font-medium">{u.title}</div>
                        <p className="mt-1 text-sm text-muted-foreground">{u.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl border border-soft bg-surface/60 p-5">
                <div className="text-xs text-muted-foreground">Founders</div>
                <ul className="mt-3 space-y-2">
                  {s.founders.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <Avatar initials={f.split(" ").map((s) => s[0]).join("")} size={36} />
                      <div>
                        <div className="text-sm">{f}</div>
                        <div className="text-[11px] text-muted-foreground">Co-founder</div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </Section>
    </SiteShell>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-soft bg-white/[0.03] p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-lg font-semibold tracking-tight">{value}</div>
    </div>
  );
}
