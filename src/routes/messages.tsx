import { createFileRoute } from "@tanstack/react-router";
import { Search, Send, Paperclip, Smile, Phone, Video } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [
      { title: "Messages — Camet" },
      { name: "description", content: "Realtime conversations with clients and collaborators." },
    ],
  }),
  component: MessagesPage,
});

const convos = [
  { n: "Sara Martín", l: "Sending V2 in an hour 🙌", t: "2m", c: "oklch(0.55 0.22 295)", u: true, a: true },
  { n: "Helix · Team", l: "Liam: PR is ready for review", t: "14m", c: "oklch(0.55 0.18 250)", u: true },
  { n: "Diego Pereira", l: "Render is exporting…", t: "1h", c: "oklch(0.55 0.2 25)" },
  { n: "Mei Lin", l: "Loved the shots ❤️", t: "3h", c: "oklch(0.55 0.17 160)" },
  { n: "Northwind", l: "Scheduling kickoff call", t: "Yest", c: "oklch(0.6 0.22 295)" },
  { n: "Priya Rao", l: "Notes uploaded", t: "Mon", c: "oklch(0.6 0.18 200)" },
];

const msgs = [
  { me: false, t: "Hey! Just dropped the V1 of the landing page in the drive." },
  { me: false, t: "Let me know what you think of the hero direction." },
  { me: true, t: "Just opened it — the gradient hero feels so on-brand 🔥" },
  { me: true, t: "Could we try one variant with a darker, more cinematic feel?" },
  { me: false, t: "Sending V2 in an hour 🙌" },
];

function MessagesPage() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-7xl px-5 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
      </div>
      <div className="mx-auto max-w-7xl px-5 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-0 rounded-2xl border border-soft glass overflow-hidden h-[72vh]">
          <aside className="border-r border-soft bg-background/40">
            <div className="p-3 border-b border-soft">
              <div className="flex items-center gap-2 rounded-lg border border-soft bg-white/[0.03] px-3 py-2">
                <Search className="h-3.5 w-3.5 text-muted-foreground" />
                <input className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground" placeholder="Search conversations" />
              </div>
            </div>
            <ul className="overflow-y-auto h-[calc(72vh-60px)]">
              {convos.map((c, i) => (
                <li key={c.n} className={`flex items-start gap-3 px-4 py-3 border-b border-soft cursor-pointer ${i===0 ? "bg-white/[0.04]" : "hover:bg-white/[0.025]"}`}>
                  <div className="relative shrink-0">
                    <div className="h-9 w-9 rounded-full" style={{ background: `linear-gradient(135deg, ${c.c}, oklch(0.2 0.02 265))` }} />
                    {c.a && <span className="absolute -bottom-0 -right-0 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-background"/>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium truncate">{c.n}</div>
                      <div className="text-[10px] text-muted-foreground">{c.t}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-[12px] text-muted-foreground truncate">{c.l}</div>
                      {c.u && <span className="ml-2 h-1.5 w-1.5 rounded-full bg-electric" />}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </aside>

          <section className="flex flex-col">
            <header className="flex items-center justify-between border-b border-soft px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full" style={{ background: "linear-gradient(135deg, oklch(0.55 0.22 295), oklch(0.2 0.02 265))" }} />
                <div>
                  <div className="text-sm font-semibold">Sara Martín</div>
                  <div className="text-[11px] text-success">Online · Stanford</div>
                </div>
              </div>
              <div className="flex gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                <Video className="h-4 w-4" />
              </div>
            </header>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.me ? "bg-foreground text-background rounded-br-md" : "glass rounded-bl-md"}`}>
                    {m.t}
                  </div>
                </div>
              ))}
              <div className="flex justify-start">
                <div className="glass rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-1">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="h-1.5 w-1.5 rounded-full bg-muted-foreground animate-pulse-glow" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <footer className="border-t border-soft p-3">
              <div className="flex items-center gap-2 rounded-xl border border-soft bg-white/[0.03] px-3 py-2">
                <Paperclip className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Write a message…" className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                <Smile className="h-4 w-4 text-muted-foreground" />
                <button className="rounded-lg bg-foreground text-background p-1.5">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </footer>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
