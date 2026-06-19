import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteShell";
import { Section, PrimaryButton, GhostButton } from "@/components/site/Primitives";
import { Sparkles, Send, Wand2, DollarSign, Image as ImageIcon, BookOpen, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ai")({
  head: () => ({ meta: [{ title: "Camet AI — your campus copilot" }] }),
  component: AIPage,
});

const PROMPTS = [
  { icon: Wand2,      label: "Optimize my profile",  q: "Review my Camet profile and suggest improvements to land more gigs." },
  { icon: DollarSign, label: "Suggest gig pricing",  q: "What should I charge for a 3-page landing page (Figma + Webflow)?" },
  { icon: ImageIcon,  label: "Review my portfolio",  q: "Critique my portfolio — what's missing for product design roles?" },
  { icon: BookOpen,   label: "Career advice",        q: "I'm a 3rd-year CS student. What roles match my Camet history?" },
  { icon: Briefcase,  label: "Find me projects",     q: "Show me 5 active projects on Camet that fit my skills." },
];

type Msg = { role: "user" | "assistant"; text: string };

function AIPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hey 👋 I'm Camet AI. Ask me to optimize your profile, price a gig, review your portfolio, or find work that fits you." },
  ]);
  const [input, setInput] = useState("");

  const send = (q?: string) => {
    const text = (q ?? input).trim();
    if (!text) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setTimeout(() => {
      setMessages((m) => [...m, {
        role: "assistant",
        text: "Here's what I'd do: tighten your bio to a single outcome-driven line, pin 3 portfolio pieces with measurable impact, and raise your starting price by 20% — your response rate and reviews justify it.",
      }]);
    }, 600);
  };

  return (
    <SiteShell>
      <Section className="py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          <aside>
            <div className="rounded-2xl border border-soft bg-surface/60 p-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-soft bg-gradient-to-r from-electric/15 to-violet-accent/15 px-2.5 py-1 text-[11px] text-electric">
                <Sparkles className="h-3 w-3" /> Camet AI
              </div>
              <h2 className="mt-3 text-lg font-semibold tracking-tight">Your campus copilot</h2>
              <p className="mt-1 text-xs text-muted-foreground">Trained on millions of campus gigs, projects, and pricing benchmarks.</p>
              <div className="mt-4 space-y-1.5">
                {PROMPTS.map((p) => {
                  const Icon = p.icon;
                  return (
                    <button key={p.label} onClick={() => send(p.q)} className="flex w-full items-center gap-2 rounded-lg border border-soft bg-white/[0.03] px-3 py-2 text-left text-xs hover:bg-white/[0.06] transition">
                      <Icon className="h-3.5 w-3.5 text-electric" /> {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="flex min-h-[60vh] flex-col rounded-3xl border border-soft bg-surface/40 backdrop-blur">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-gradient-to-br from-electric to-violet-accent text-background"
                      : "border border-soft bg-white/[0.04] text-foreground/90",
                  )}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-soft p-3">
              <div className="flex items-center gap-2 rounded-xl border border-soft bg-white/[0.03] px-3 py-2">
                <Sparkles className="h-4 w-4 text-electric" />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") send(); }}
                  placeholder="Ask Camet AI…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <PrimaryButton onClick={() => send()}><Send className="h-3.5 w-3.5" /></PrimaryButton>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <GhostButton className="text-[11px] py-1.5">Tone: encouraging</GhostButton>
                <GhostButton className="text-[11px] py-1.5">Use my Camet history</GhostButton>
                <GhostButton className="text-[11px] py-1.5">Cite benchmarks</GhostButton>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
