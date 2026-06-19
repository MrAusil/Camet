import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Compass, FolderKanban, MessageSquare, User, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCommandPalette } from "./CommandPalette";

const items = [
  { to: "/",          label: "Home",     icon: Home },
  { to: "/marketplace", label: "Explore", icon: Compass },
  { to: "/dashboard", label: "Projects", icon: FolderKanban },
  { to: "/messages",  label: "Inbox",    icon: MessageSquare },
  { to: "/u/$handle", label: "Profile",  icon: User, params: { handle: "rahul" } },
] as const;

export function MobileNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setOpen } = useCommandPalette();
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed bottom-20 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-electric to-violet-accent text-background shadow-[0_20px_50px_-10px_oklch(0.72_0.19_250/0.6)] active:scale-95 transition"
        aria-label="Quick create"
      >
        <Plus className="h-5 w-5" />
      </button>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-soft bg-background/85 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
        <ul className="grid grid-cols-5">
          {items.map((it) => {
            const Icon = it.icon;
            const active = it.to === "/" ? pathname === "/" : pathname.startsWith(it.to.split("/$")[0]);
            return (
              <li key={it.label}>
                <Link
                  to={it.to as never}
                  params={"params" in it ? (it.params as never) : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] transition",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className={cn("h-[18px] w-[18px]", active && "text-electric")} />
                  {it.label}
                  {active && <span className="mt-0.5 h-1 w-1 rounded-full bg-electric" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
