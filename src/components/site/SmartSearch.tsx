import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Sparkles, TrendingUp, Clock3, X } from "lucide-react";
import { Avatar } from "./Identity";

const RECENT = ["UI designer", "Next.js dev", "Reels editor", "Logo for SaaS"];
const TRENDING = ["AI agents", "Framer", "After Effects", "Webflow", "Figma plugin", "DevOps", "SwiftUI", "Notion templates"];
const PEOPLE = [
  { handle: "rahul",   name: "Rahul Verma",  uni: "IIT Delhi",       skill: "Product Designer" },
  { handle: "ananya",  name: "Ananya Iyer",  uni: "BITS Pilani",     skill: "Frontend Engineer" },
  { handle: "sneha",   name: "Sneha R.",     uni: "NIT Trichy",      skill: "Video Editor" },
];
const PROJECTS = [
  { id: "p1", title: "Founding designer at Looma", tag: "Equity + Stipend" },
  { id: "p2", title: "Reels editor for a YC startup", tag: "₹25,000 / mo" },
  { id: "p3", title: "Landing page for student bank", tag: "₹40,000 fixed" },
];

export function SmartSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault(); setOpen(true);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 rounded-lg border border-soft bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06] transition w-64"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search talent, gigs, anything…</span>
        <span className="ml-auto rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px]">/</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center pt-[10vh] px-4 animate-fade-up">
          <div className="absolute inset-0 bg-background/70 backdrop-blur-md" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-soft bg-surface/95 shadow-glow">
            <div className="flex items-center gap-3 border-b border-soft px-4 py-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Search talent, services, projects…"
                className="w-full bg-transparent text-sm placeholder:text-muted-foreground outline-none"
                onKeyDown={(e) => { if (e.key === "Enter") { setOpen(false); nav({ to: "/marketplace" }); } }}
              />
              <button onClick={() => setOpen(false)} className="rounded-md p-1 hover:bg-white/[0.06]"><X className="h-3.5 w-3.5" /></button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
              <button
                onClick={() => { setOpen(false); nav({ to: "/ai" }); }}
                className="flex w-full items-center gap-3 rounded-xl border border-soft bg-gradient-to-r from-electric/10 to-violet-accent/10 px-3 py-3 text-left hover:bg-white/[0.04] transition"
              >
                <Sparkles className="h-4 w-4 text-electric" />
                <span className="text-sm">Ask Camet AI {q ? <span className="text-muted-foreground">— “{q}”</span> : "anything…"}</span>
              </button>

              <SearchGroup icon={<Clock3 className="h-3 w-3" />} label="Recent">
                {RECENT.map((r) => (
                  <button key={r} onClick={() => setQ(r)} className="rounded-full border border-soft bg-white/[0.03] px-2.5 py-1 text-xs hover:bg-white/[0.06]">{r}</button>
                ))}
              </SearchGroup>

              <SearchGroup icon={<TrendingUp className="h-3 w-3" />} label="Trending skills">
                {TRENDING.map((t) => (
                  <button key={t} onClick={() => setQ(t)} className="rounded-full border border-soft bg-white/[0.03] px-2.5 py-1 text-xs hover:bg-white/[0.06]">#{t}</button>
                ))}
              </SearchGroup>

              <div>
                <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Suggested talent</div>
                <div className="space-y-1">
                  {PEOPLE.map((p) => (
                    <Link key={p.handle} to="/u/$handle" params={{ handle: p.handle }} onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg p-2 hover:bg-white/[0.04]">
                      <Avatar initials={p.name.split(" ").map((s) => s[0]).join("")} size={32} />
                      <div className="min-w-0">
                        <div className="text-sm">{p.name}</div>
                        <div className="text-[11px] text-muted-foreground">{p.skill} • {p.uni}</div>
                      </div>
                      <span className="ml-auto text-[10px] text-muted-foreground">@{p.handle}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">Open projects</div>
                <div className="space-y-1">
                  {PROJECTS.map((p) => (
                    <Link key={p.id} to="/startups" onClick={() => setOpen(false)}
                      className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-white/[0.04]">
                      <div className="text-sm">{p.title}</div>
                      <span className="rounded-full border border-soft bg-white/[0.03] px-2 py-0.5 text-[10px] text-muted-foreground">{p.tag}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SearchGroup({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">{icon} {label}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
