import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Briefcase, LayoutGrid, MessagesSquare, Settings2, Star, Users, Wallet, BarChart3, PieChart, Calendar, ImageIcon } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { Card } from "@/components/site/Primitives";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Camet" },
      { name: "description", content: "Track revenue, orders, and projects on Camet." },
    ],
  }),
  component: DashboardPage,
});

const nav: { icon: typeof LayoutGrid; label: string; active?: boolean; to: "/dashboard" | "/messages" | "/earnings" }[] = [
  { icon: LayoutGrid, label: "Overview", active: true, to: "/dashboard" },
  { icon: Briefcase, label: "Orders", to: "/dashboard" },
  { icon: MessagesSquare, label: "Messages", to: "/messages" },
  { icon: ImageIcon, label: "Portfolio", to: "/dashboard" },
  { icon: Wallet, label: "Earnings", to: "/earnings" },
  { icon: BarChart3, label: "Analytics", to: "/dashboard" },
  { icon: Settings2, label: "Settings", to: "/dashboard" },
];

function DashboardPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:flex flex-col border-r border-soft bg-sidebar/60 backdrop-blur p-4 sticky top-0 h-screen">
        <Link to="/" className="flex items-center gap-2 px-2 py-1">
          <Logo className="h-7 w-7" />
          <span className="font-semibold tracking-tight">Camet</span>
        </Link>
        <div className="mt-8 text-[10px] uppercase tracking-widest text-muted-foreground px-2">Workspace</div>
        <nav className="mt-2 space-y-0.5">
          {nav.map((n) => (
            <Link key={n.label} to={n.to} className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm ${n.active ? "bg-white/[0.06] text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"}`}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-xl border border-soft bg-white/[0.03] p-4">
          <div className="text-sm font-medium">Upgrade to Pro</div>
          <p className="mt-1 text-xs text-muted-foreground">0% platform fee, priority listing, advanced analytics.</p>
          <button className="mt-3 w-full rounded-md bg-foreground text-background text-xs font-medium py-1.5">Upgrade →</button>
        </div>
      </aside>

      <main className="p-6 md:p-10">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-xs text-muted-foreground">Good evening, Aarav</div>
            <h1 className="mt-1 text-2xl md:text-3xl font-semibold tracking-tight">Overview</h1>
          </div>
          <div className="flex gap-2">
            <button className="rounded-lg border border-soft bg-white/[0.04] px-3 py-1.5 text-xs">This month</button>
            <Link to="/gigs/new" className="rounded-lg bg-foreground text-background px-3 py-1.5 text-xs font-medium">New gig</Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: "Revenue", v: "$12,480", d: "+18% MoM", i: Wallet },
            { l: "Active orders", v: "7", d: "+2 this week", i: Briefcase },
            { l: "Rating", v: "4.92", d: "127 reviews", i: Star },
            { l: "Followers", v: "1,284", d: "+96", i: Users },
          ].map((k) => (
            <Card key={k.l} className="p-5">
              <div className="flex items-center justify-between text-muted-foreground">
                <div className="text-[11px] uppercase tracking-widest">{k.l}</div>
                <k.i className="h-3.5 w-3.5" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight">{k.v}</div>
              <div className="mt-1 text-[11px] text-success flex items-center gap-1"><ArrowUpRight className="h-3 w-3"/>{k.d}</div>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium">Revenue</h3>
                <p className="text-[11px] text-muted-foreground">Last 30 days</p>
              </div>
              <div className="flex gap-1 text-[11px]">
                {["7d","30d","90d","All"].map((t,i)=> (
                  <span key={t} className={`rounded px-2 py-0.5 ${i===1 ? "bg-white/[0.08] text-foreground" : "text-muted-foreground"}`}>{t}</span>
                ))}
              </div>
            </div>
            <BigChart />
          </Card>
          <Card className="p-6">
            <h3 className="text-sm font-medium">Order mix</h3>
            <p className="text-[11px] text-muted-foreground">By category</p>
            <Donut />
            <ul className="mt-4 space-y-2 text-xs">
              {[
                { c: "Web dev", v: 48, col: "oklch(0.72 0.19 250)" },
                { c: "Design", v: 28, col: "oklch(0.66 0.24 295)" },
                { c: "Tutoring", v: 14, col: "oklch(0.72 0.17 160)" },
                { c: "Other", v: 10, col: "oklch(0.82 0.17 80)" },
              ].map((r) => (
                <li key={r.c} className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: r.col }}/>{r.c}</div>
                  <span className="text-muted-foreground">{r.v}%</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="mt-6 grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 p-0 overflow-hidden">
            <div className="flex items-center justify-between p-5">
              <h3 className="text-sm font-medium">Upcoming deliveries</h3>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="divide-y divide-white/[0.06] border-t border-soft">
              {[
                { p: "Landing page redesign", c: "Helix · Sara M.", due: "Tomorrow", price: "$680" },
                { p: "Onboarding video edit", c: "Northwind · Diego P.", due: "Fri", price: "$420" },
                { p: "Brand identity refresh", c: "Studyloop · Ava T.", due: "Mon", price: "$1,200" },
                { p: "Algo tutoring session", c: "Personal · Priya R.", due: "Wed", price: "$50" },
              ].map((o) => (
                <div key={o.p} className="grid grid-cols-12 items-center px-5 py-4 hover:bg-white/[0.025] transition">
                  <div className="col-span-7">
                    <div className="text-sm font-medium">{o.p}</div>
                    <div className="text-[11px] text-muted-foreground">{o.c}</div>
                  </div>
                  <div className="col-span-3 text-xs text-muted-foreground">Due {o.due}</div>
                  <div className="col-span-2 text-right text-sm font-semibold">{o.price}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-sm font-medium">Recent activity</h3>
            <ul className="mt-4 space-y-3 text-xs">
              {[
                { t: "5★ review from Mei Lin", c: "2m ago", i: <Star className="h-3 w-3 text-warning"/> },
                { t: "Payment received · $240", c: "1h ago", i: <Wallet className="h-3 w-3 text-success"/> },
                { t: "New message from Diego", c: "3h ago", i: <MessagesSquare className="h-3 w-3 text-electric"/> },
                { t: "Order #2189 delivered", c: "Today, 09:14", i: <Briefcase className="h-3 w-3"/> },
                { t: "Joined Helix startup team", c: "Yesterday", i: <Users className="h-3 w-3"/> },
              ].map((a, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <div className="mt-0.5 grid h-6 w-6 place-items-center rounded-md border border-soft bg-white/[0.04]">{a.i}</div>
                  <div>
                    <div className="text-foreground/90">{a.t}</div>
                    <div className="text-muted-foreground">{a.c}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}

function BigChart() {
  const points = [12, 18, 14, 24, 22, 30, 28, 36, 32, 40, 38, 52, 48, 58, 62, 70, 66, 78, 74, 88];
  const max = 100, w = 100, h = 36;
  const step = w / (points.length - 1);
  const path = points.map((p,i)=>`${i===0?"M":"L"} ${i*step} ${h - (p/max)*h}`).join(" ");
  const area = `${path} L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-6 w-full h-48" preserveAspectRatio="none">
      <defs>
        <linearGradient id="rev2" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.72 0.19 250)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="oklch(0.72 0.19 250)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#rev2)" />
      <path d={path} fill="none" stroke="oklch(0.8 0.18 260)" strokeWidth="0.5" />
    </svg>
  );
}

function Donut() {
  const data = [
    { v: 48, c: "oklch(0.72 0.19 250)" },
    { v: 28, c: "oklch(0.66 0.24 295)" },
    { v: 14, c: "oklch(0.72 0.17 160)" },
    { v: 10, c: "oklch(0.82 0.17 80)" },
  ];
  const total = data.reduce((s, d) => s + d.v, 0);
  const R = 38, C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="relative mt-6 mx-auto h-40 w-40">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        {data.map((d, i) => {
          const len = (d.v / total) * C;
          const el = (
            <circle key={i} r={R} cx="50" cy="50" fill="none" stroke={d.c} strokeWidth="10"
                    strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} strokeLinecap="butt" />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Orders</div>
          <div className="text-xl font-semibold">186</div>
        </div>
      </div>
      <PieChart className="hidden" />
    </div>
  );
}
