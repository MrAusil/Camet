import { useEffect, useState, createContext, useContext, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Command } from "cmdk";
import { COMMAND_ACTIONS } from "@/lib/mock-data";
import { Search, ArrowRight, Sparkles } from "lucide-react";

type Ctx = { open: boolean; setOpen: (v: boolean) => void };
const CommandCtx = createContext<Ctx>({ open: false, setOpen: () => {} });

export function useCommandPalette() { return useContext(CommandCtx); }

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <CommandCtx.Provider value={{ open, setOpen }}>
      {children}
      <CommandPalette open={open} setOpen={setOpen} />
    </CommandCtx.Provider>
  );
}

function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const navigate = useNavigate();
  if (!open) return null;
  const groups = Array.from(new Set(COMMAND_ACTIONS.map((a) => a.group)));
  const go = (to: string) => { setOpen(false); navigate({ to: to as never }); };
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 animate-fade-up">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-md" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-soft bg-surface/95 shadow-glow">
        <Command label="Camet command menu" className="[&_[cmdk-input]]:outline-none">
          <div className="flex items-center gap-3 border-b border-soft px-4 py-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Command.Input
              autoFocus
              placeholder="Type a command, search talent, or ask Camet AI…"
              className="w-full bg-transparent text-sm placeholder:text-muted-foreground"
            />
            <kbd className="rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">ESC</kbd>
          </div>
          <Command.List className="max-h-[55vh] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">
              No results. Try “gig”, “earnings”, or “hackathon”.
            </Command.Empty>
            <Command.Group heading="Ask Camet AI" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground">
              <Command.Item onSelect={() => go("/ai")} className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm aria-selected:bg-white/[0.06]">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-electric" />
                  Ask Camet AI anything…
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Command.Item>
            </Command.Group>
            {groups.map((g) => (
              <Command.Group key={g} heading={g} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground">
                {COMMAND_ACTIONS.filter((a) => a.group === g).map((a) => (
                  <Command.Item
                    key={a.id}
                    value={a.label}
                    onSelect={() => go(a.to)}
                    className="group flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm aria-selected:bg-white/[0.06]"
                  >
                    <span className="text-foreground/90">{a.label}</span>
                    <span className="flex items-center gap-1">
                      {a.hint.split(" ").map((k) => (
                        <kbd key={k} className="rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">{k}</kbd>
                      ))}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
          <div className="flex items-center justify-between border-t border-soft px-3 py-2 text-[11px] text-muted-foreground">
            <span>Camet Command</span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 font-mono">↑↓</kbd> navigate
              <kbd className="ml-2 rounded border border-soft bg-white/[0.06] px-1.5 py-0.5 font-mono">↵</kbd> open
            </span>
          </div>
        </Command>
      </div>
    </div>
  );
}
