import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, Pill, StatTile } from "@/components/site/PageHeader";
import { Card, GhostButton, Section } from "@/components/site/Primitives";
import { EmptyState } from "@/components/site/EmptyState";
import { ORDER_STATES, ORDER_STATE_META } from "@/constants";
import { ordersService } from "@/services";
import { useResource } from "@/hooks/useResource";
import type { Order, OrderState, Paginated } from "@/types";
import { useState } from "react";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "Orders — Camet" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const [filter, setFilter] = useState<OrderState | "All">("All");
  const { data, loading, error, refetch } = useResource<Paginated<Order>>(
    () => ordersService.list(filter === "All" ? {} : { filter: { state: filter } }),
    [filter],
  );
  const list = data?.items ?? [];

  const states: Array<OrderState | "All"> = ["All", ...ORDER_STATES];

  return (
    <SiteShell>
      <PageHeader eyebrow="Workspace" title="Orders" description="Every project, every state, every payout — in one calm cockpit." />
      <Section className="!py-12 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatTile label="Active" value="—" sub="awaiting data" accent="oklch(0.72 0.19 250)" />
          <StatTile label="Pending" value="—" sub="awaiting data" accent="oklch(0.78 0.16 80)" />
          <StatTile label="Completed (30d)" value="—" sub="awaiting data" accent="oklch(0.7 0.18 160)" />
          <StatTile label="Disputed" value="—" sub="awaiting data" accent="oklch(0.62 0.23 25)" />
        </div>

        <div className="flex flex-wrap gap-2 border-b border-soft pb-3 overflow-x-auto" role="tablist">
          {states.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={filter === s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60 ${filter === s ? "bg-foreground text-background" : "border border-soft text-muted-foreground hover:text-foreground"}`}>
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <Card className="!p-0 overflow-hidden">
            <div className="p-5 space-y-3" aria-busy="true">
              {[0,1,2,3].map((i) => <div key={i} className="skeleton h-12 w-full rounded-lg" />)}
            </div>
          </Card>
        ) : error ? (
          <EmptyState
            icon="⚠️"
            title="Couldn't load orders"
            description="We couldn't fetch your orders right now."
            action={<GhostButton onClick={() => void refetch()}>Retry</GhostButton>}
          />
        ) : list.length === 0 ? (
          <EmptyState
            icon="📦"
            title={filter === "All" ? "No orders yet" : `No ${filter.toLowerCase()} orders`}
            description="When clients hire you or you place an order, it'll show up here with its full timeline."
            action={<Link to="/marketplace"><GhostButton>Browse marketplace</GhostButton></Link>}
            secondary={<Link to="/gigs/new"><GhostButton>Create a gig</GhostButton></Link>}
          />
        ) : (
          <Card className="!p-0 overflow-hidden">
            <div className="grid grid-cols-[1fr_140px_120px_120px_100px] px-5 py-3 text-[11px] uppercase tracking-wider text-muted-foreground border-b border-soft">
              <div>Order</div><div>State</div><div>Amount</div><div>Due</div><div className="text-right">Progress</div>
            </div>
            {list.map((o) => {
              const meta = ORDER_STATE_META[o.state];
              return (
                <Link key={o.id} to="/orders/$id" params={{ id: o.id }} className="grid grid-cols-[1fr_140px_120px_120px_100px] items-center px-5 py-4 border-b border-soft last:border-0 hover:bg-white/[0.03] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{o.title}</div>
                    <div className="text-xs text-muted-foreground">{o.id} · {o.buyerName ?? o.buyerId}</div>
                  </div>
                  <div><Pill tone={meta.tone}>{o.state}</Pill></div>
                  <div className="text-sm font-medium">{o.amount.currency === "INR" ? "₹" : ""}{o.amount.amount.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">{o.dueAt ?? "—"}</div>
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-16 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${o.progress}%` }} /></div>
                    <span className="text-xs text-muted-foreground w-8 text-right">{o.progress}%</span>
                  </div>
                </Link>
              );
            })}
          </Card>
        )}
      </Section>
    </SiteShell>
  );
}
