import { Link } from "@tanstack/react-router";
import { Menu, X, Sparkles, Command as CmdIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { NotificationButton } from "./NotificationCenter";
import { SmartSearchTrigger } from "./SmartSearch";
import { useCommandPalette } from "./CommandPalette";

const links = [
  { to: "/marketplace", label: "Marketplace" },
  { to: "/talent", label: "Talent" },
  { to: "/hubs", label: "Hubs" },
  { to: "/startups", label: "Startups" },
  { to: "/community", label: "Community" },
  { to: "/pricing", label: "Pricing" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { setOpen: setCmd } = useCommandPalette();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        className={`absolute inset-0 -z-10 transition-all duration-300 ${
          scrolled
            ? "bg-background/80 backdrop-blur-xl border-b border-soft elev-2"
            : "bg-background/40 backdrop-blur-md border-b border-transparent"
        }`}
      />
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2 group press">
          <Logo className="h-7 w-7 transition-transform duration-300 group-hover:rotate-6" />
          <span className="text-[15px] font-semibold tracking-tight">Camet</span>
          <span className="ml-1 hidden md:inline-flex items-center gap-1 rounded-full border border-soft bg-surface px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            <Sparkles className="h-2.5 w-2.5 text-electric" /> beta
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-0.5">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="nav-underline relative px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md"
              activeProps={{
                className: "text-foreground",
                "data-active": "true" as unknown as string,
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <SmartSearchTrigger />
          <button
            onClick={() => setCmd(true)}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-md border border-soft bg-white/[0.03] px-2 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06] hover:border-white/15 transition press"
            aria-label="Open command palette"
            title="⌘K"
          >
            <CmdIcon className="h-3.5 w-3.5" />
            <kbd className="font-mono">⌘K</kbd>
          </button>
          <NotificationButton />
          <Link
            to="/dashboard"
            className="text-sm text-muted-foreground hover:text-foreground px-3 py-2 transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/onboarding"
            className="group relative inline-flex items-center gap-1.5 rounded-lg bg-foreground text-background px-3.5 py-2 text-sm font-medium hover:bg-foreground/90 transition press shadow-[0_10px_30px_-10px_oklch(0.72_0.19_250/0.55)]"
          >
            Get started
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-md border border-soft bg-surface press"
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden border-t border-soft bg-background/95 backdrop-blur-xl animate-fade-in">
          <div className="mx-auto max-w-7xl px-5 py-3 flex flex-col">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="py-3 text-sm text-muted-foreground hover:text-foreground border-b border-soft last:border-0"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/gigs/new"
              className="mt-3 rounded-lg bg-foreground text-background px-3.5 py-3 text-sm font-medium text-center press"
              onClick={() => setOpen(false)}
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
