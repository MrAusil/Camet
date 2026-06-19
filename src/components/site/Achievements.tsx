import { useState } from "react";
import { ACHIEVEMENTS, type Achievement } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Lock, Sparkles, X } from "lucide-react";
import confetti from "canvas-confetti";

const RARITY: Record<Achievement["rarity"], string> = {
  Common: "from-white/10 to-white/[0.02]",
  Rare: "from-electric/20 to-electric/[0.04]",
  Epic: "from-violet-accent/25 to-violet-accent/[0.04]",
  Legendary: "from-[oklch(0.82_0.17_80/0.3)] to-[oklch(0.82_0.17_80/0.05)]",
};

export function AchievementGrid({ items = ACHIEVEMENTS }: { items?: Achievement[] }) {
  const [selected, setSelected] = useState<Achievement | null>(null);
  const open = (a: Achievement) => {
    setSelected(a);
    if (a.unlocked) {
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.4 }, colors: ["#6aa6ff", "#b486ff", "#ffe27a", "#7be3b9"] });
    }
  };
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {items.map((a) => (
          <button
            key={a.id}
            onClick={() => open(a)}
            className={cn(
              "group relative overflow-hidden rounded-2xl border border-soft p-4 text-left hover-lift",
              "bg-gradient-to-br", RARITY[a.rarity],
              !a.unlocked && "opacity-60",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl drop-shadow">{a.icon}</span>
              {!a.unlocked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
            </div>
            <div className="mt-3 text-sm font-semibold">{a.name}</div>
            <div className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{a.description}</div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.rarity}</span>
              {a.reward && <span className="text-[10px] text-electric">{a.reward}</span>}
            </div>
          </button>
        ))}
      </div>
      {selected && (
        <div className="fixed inset-0 z-[80] grid place-items-center p-4 animate-fade-up">
          <div className="absolute inset-0 bg-background/70 backdrop-blur-md" onClick={() => setSelected(null)} />
          <div className={cn("relative w-full max-w-sm rounded-3xl border border-soft p-6 text-center bg-gradient-to-br", RARITY[selected.rarity])}>
            <button onClick={() => setSelected(null)} className="absolute right-3 top-3 rounded-md p-1 hover:bg-white/[0.08]"><X className="h-4 w-4" /></button>
            <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl border border-soft bg-surface/80 text-5xl shadow-glow">
              {selected.icon}
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-soft bg-white/[0.05] px-2.5 py-1 text-[10px] uppercase tracking-wider">
              <Sparkles className="h-3 w-3 text-electric" /> {selected.rarity} achievement
            </div>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">{selected.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>
            {selected.reward && (
              <div className="mt-4 rounded-xl border border-soft bg-white/[0.04] py-3 text-sm">
                Reward: <span className="text-foreground font-medium">{selected.reward}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
