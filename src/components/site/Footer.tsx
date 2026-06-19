import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const groups = [
  {
    title: "Marketplace",
    links: [
      { to: "/marketplace", label: "Browse services" },
      { to: "/talent", label: "Find talent" },
      { to: "/collections", label: "Collections" },
      { to: "/hubs", label: "Campus hubs" },
      { to: "/network", label: "Network map" },
    ],
  },
  {
    title: "Workspace",
    links: [
      { to: "/dashboard", label: "Dashboard" },
      { to: "/orders", label: "Orders" },
      { to: "/crm", label: "CRM" },
      { to: "/workspace", label: "Client workspace" },
      { to: "/files", label: "Files" },
      { to: "/escrow", label: "Escrow" },
      { to: "/disputes", label: "Disputes" },
    ],
  },
  {
    title: "Grow",
    links: [
      { to: "/pricing", label: "Pricing" },
      { to: "/boost", label: "Boost" },
      { to: "/refer", label: "Refer & earn" },
      { to: "/ambassador", label: "Ambassadors" },
      { to: "/recruit", label: "Hire talent" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/stories", label: "Success stories" },
      { to: "/economy", label: "Campus economy" },
      { to: "/investors", label: "Investors" },
      { to: "/admin", label: "Admin" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-32 border-t border-soft">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-10 px-5 py-16 md:grid-cols-6">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <Logo className="h-7 w-7" />
            <span className="text-base font-semibold">Camet</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            The campus talent marketplace. Earn, build, and grow alongside the brightest students on your campus.
          </p>
          <p className="mt-8 text-xs text-muted-foreground">
            (c) {new Date().getFullYear()} Camet. All rights reserved.
          </p>
        </div>
        {groups.map((g) => (
          <div key={g.title}>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">{g.title}</div>
            <ul className="mt-4 space-y-2.5">
              {g.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-foreground/80 hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
