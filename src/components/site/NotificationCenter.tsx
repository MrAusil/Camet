import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, X, CircleDot, Inbox, CreditCard, MessageSquare, FolderKanban, Trophy, Users, AtSign, Settings2 } from "lucide-react";
import type { AppNotification, NotificationCategory } from "@/types";
import { notificationsService } from "@/services";
import { useResource } from "@/hooks/useResource";
import { EmptyState } from "@/components/site/EmptyState";
import { cn } from "@/lib/utils";

const ICON: Record<NotificationCategory, typeof Bell> = {
  Orders: Inbox,
  Payments: CreditCard,
  Messages: MessageSquare,
  Projects: FolderKanban,
  Achievements: Trophy,
  Community: Users,
  Mentions: AtSign,
  System: Settings2,
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "";
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export function NotificationButton() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationCategory | "All">("All");
  const { data, loading, error, refetch } = useResource<AppNotification[]>(
    () => notificationsService.list(),
    [],
  );
  const notifications = data ?? [];
  const unread = notifications.filter((n) => !n.readAt).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const list = filter === "All" ? notifications : notifications.filter((n) => n.category === filter);
  const cats: Array<NotificationCategory | "All"> = ["All", "Orders", "Payments", "Messages", "Projects", "Achievements", "Community", "Mentions", "System"];

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative rounded-md border border-soft bg-white/[0.03] p-2 text-foreground/80 hover:text-foreground hover:bg-white/[0.06] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60"
        aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-electric px-1 text-[10px] font-semibold text-background">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Notifications">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md animate-fade-up border-l border-soft bg-surface/95 backdrop-blur-xl shadow-glow flex flex-col">
            <div className="flex items-center justify-between border-b border-soft px-5 py-4">
              <div className="flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-electric animate-pulse-glow" />
                <h2 className="text-sm font-semibold">Inbox</h2>
                <span className="text-xs text-muted-foreground">{unread} unread</span>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-md p-1 hover:bg-white/[0.06]" aria-label="Close notifications"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto border-b border-soft px-4 py-2" role="tablist">
              {cats.map((c) => (
                <button
                  key={c}
                  role="tab"
                  aria-selected={filter === c}
                  onClick={() => setFilter(c)}
                  className={cn(
                    "rounded-full border border-soft px-2.5 py-1 text-[11px] whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric/60",
                    filter === c ? "bg-white/[0.08] text-foreground" : "bg-white/[0.02] text-muted-foreground hover:text-foreground",
                  )}
                >{c}</button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-6 space-y-3" aria-busy="true">
                  {[0,1,2].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="skeleton h-9 w-9 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="skeleton h-3 w-2/3" />
                        <div className="skeleton h-2.5 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-6">
                  <EmptyState
                    icon="⚠️"
                    title="Couldn't load notifications"
                    description="Check your connection and try again."
                    action={
                      <button onClick={() => void refetch()} className="rounded-md border border-soft bg-white/[0.05] px-3 py-1.5 text-xs hover:bg-white/[0.08]">
                        Retry
                      </button>
                    }
                  />
                </div>
              ) : list.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon="🔔"
                    title="You're all caught up"
                    description="New activity will appear here as orders, messages, and milestones come in."
                  />
                </div>
              ) : (
                list.map((n, i) => {
                  const Icon = ICON[n.category];
                  const isUnread = !n.readAt;
                  return (
                    <Link
                      key={n.id}
                      to={(n.href ?? "/dashboard") as never}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "group flex gap-3 border-b border-soft/70 px-5 py-4 transition hover:bg-white/[0.03]",
                        isUnread && "bg-white/[0.02]",
                      )}
                      style={{ animation: `fade-up .5s ${i * 40}ms both` }}
                    >
                      <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-soft bg-white/[0.04]">
                        <Icon className="h-4 w-4 text-electric" />
                        {isUnread && <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-electric shadow-[0_0_10px_oklch(0.72_0.19_250/0.8)]" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-medium text-foreground">{n.title}</p>
                          <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{n.body}</p>
                        <span className="mt-1 inline-block text-[10px] uppercase tracking-wider text-muted-foreground/70">{n.category}</span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
            <div className="border-t border-soft p-3 text-center text-[11px] text-muted-foreground">
              Inbox stays clean — we only ping you when it matters.
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
