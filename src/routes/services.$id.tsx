import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { PageHeader, StatTile, Pill } from "@/components/site/PageHeader";
import { Card, PrimaryButton, GhostButton, Section } from "@/components/site/Primitives";
import { Star, Clock, RefreshCw, Check, Shield, Heart, Share2, Play, MessageSquare, ChevronRight } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/services/$id")({
  head: () => ({ meta: [{ title: "Pixel-perfect landing pages — Camet" }, { name: "description", content: "Premium student-built service on Camet." }] }),
  component: ServiceDetail,
});

const PACKAGES = [
  { name: "Basic", price: 89, delivery: "3d", revisions: 1, features: ["1 landing page", "Responsive design", "Source files", "1 revision"] },
  { name: "Standard", price: 189, delivery: "5d", revisions: 3, features: ["Up to 3 sections", "Tailwind + Next.js", "Light animations", "3 revisions", "Lighthouse 95+"] },
  { name: "Premium", price: 389, delivery: "7d", revisions: 99, features: ["Full landing site", "Custom CMS", "Framer Motion polish", "Unlimited revisions", "Deployment + handover"] },
];

const ADDONS = [
  { name: "Extra fast delivery (24h)", price: 49 },
  { name: "Additional page", price: 39 },
  { name: "SEO meta + sitemap", price: 25 },
  { name: "Source figma file", price: 19 },
];

const FAQ = [
  { q: "Do you provide the source code?", a: "Yes — all packages include the full source repo handed over via GitHub or zip." },
  { q: "Can I share private brand assets?", a: "Absolutely. Files are uploaded into the encrypted order workspace, not over email." },
  { q: "What if I need design changes after delivery?", a: "Every package includes revisions. Beyond that, addons are pay-per-change." },
];

function ServiceDetail() {
  const [pkg, setPkg] = useState(1);
  const [saved, setSaved] = useState(false);
  const p = PACKAGES[pkg];
  return (
    <SiteShell>
      <PageHeader
        eyebrow="Service"
        title="Pixel-perfect landing pages built in Next.js + Tailwind"
        description="Premium conversion-focused landing pages with motion polish — delivered in days, not weeks."
        actions={
          <>
            <GhostButton onClick={() => setSaved(!saved)}>
              <Heart className={`h-3.5 w-3.5 ${saved ? "fill-destructive text-destructive" : ""}`} /> {saved ? "Saved" : "Save"}
            </GhostButton>
            <GhostButton><Share2 className="h-3.5 w-3.5" /> Share</GhostButton>
          </>
        }
      />
      <Section className="!py-12 grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-8">
          {/* Gallery */}
          <Card className="!p-0 overflow-hidden">
            <div className="relative aspect-[16/9]" style={{ background: "linear-gradient(135deg, oklch(0.55 0.18 250), oklch(0.2 0.02 265))" }}>
              <div className="absolute inset-0 bg-dotgrid opacity-30" />
              <button className="absolute inset-0 grid place-items-center">
                <span className="h-16 w-16 rounded-full bg-white/10 backdrop-blur grid place-items-center border border-white/20"><Play className="h-6 w-6 text-white" /></span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 p-1">
              {[295, 250, 80, 160].map((h, i) => (
                <div key={i} className="aspect-video rounded-md" style={{ background: `linear-gradient(135deg, oklch(0.6 0.22 ${h}), oklch(0.2 0.02 265))` }} />
              ))}
            </div>
          </Card>

          {/* Seller card */}
          <Card>
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-full grid place-items-center text-white font-semibold" style={{ background: "oklch(0.55 0.18 250)" }}>AK</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold">Aarav Khanna</h3>
                  <Pill tone="info"><Shield className="h-3 w-3" /> Top Rated</Pill>
                  <Pill tone="success"><Check className="h-3 w-3" /> Verified</Pill>
                </div>
                <div className="text-sm text-muted-foreground mt-0.5">Founding designer @ Looma · IIT Bombay · 3rd year</div>
                <div className="mt-4 grid grid-cols-4 gap-3">
                  <StatTile label="Rating" value="4.9" sub="127 reviews" />
                  <StatTile label="Response" value="< 1h" sub="last 30d" />
                  <StatTile label="Delivery" value="98%" sub="on time" />
                  <StatTile label="Repeat" value="42%" sub="clients" />
                </div>
              </div>
            </div>
          </Card>

          {/* Description */}
          <Card>
            <h3 className="text-lg font-semibold">About this service</h3>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              I design and ship conversion-focused landing pages used by 40+ student startups and YC-backed teams.
              Every project is built mobile-first, scores 95+ on Lighthouse, and ships with handover docs your future-self will thank you for.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Next.js", "Tailwind", "Framer Motion", "Figma", "Vercel", "SEO"].map((t) => (
                <span key={t} className="rounded-full border border-soft bg-white/[0.04] px-3 py-1 text-xs">{t}</span>
              ))}
            </div>
          </Card>

          {/* Reviews */}
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Reviews · 127</h3>
              <div className="flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-warning text-warning" /> 4.9</div>
            </div>
            <div className="mt-5 grid md:grid-cols-2 gap-3">
              {[
                { c: "Communication", v: 5.0 }, { c: "Quality", v: 4.9 }, { c: "Delivery", v: 4.8 }, { c: "Value", v: 4.9 },
              ].map((r) => (
                <div key={r.c} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-4 py-3">
                  <span className="text-sm text-muted-foreground">{r.c}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-32 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-electric to-violet-accent" style={{ width: `${(r.v / 5) * 100}%` }} /></div>
                    <span className="text-sm font-medium">{r.v.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="border-t border-soft pt-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-electric to-violet-accent" />
                    <div>
                      <div className="text-sm font-medium">Ananya I. · IIT Delhi</div>
                      <div className="text-xs text-muted-foreground">2 weeks ago · Standard package</div>
                    </div>
                    <div className="ml-auto flex items-center gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-3 w-3 fill-warning text-warning" />)}</div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">"Aarav shipped our entire landing in 4 days and it converted 2.3× better than our old one. Communication was instant. Would hire again in a heartbeat."</p>
                </div>
              ))}
            </div>
          </Card>

          {/* FAQ */}
          <Card>
            <h3 className="text-lg font-semibold">FAQ</h3>
            <div className="mt-4 divide-y divide-white/5">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-medium">{f.q}<ChevronRight className="h-4 w-4 transition group-open:rotate-90" /></summary>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </Card>
        </div>

        {/* Sticky purchase panel */}
        <aside className="lg:sticky lg:top-24 self-start space-y-4">
          <Card className="!p-0 overflow-hidden">
            <div className="grid grid-cols-3 border-b border-soft">
              {PACKAGES.map((P, i) => (
                <button key={P.name} onClick={() => setPkg(i)} className={`px-3 py-3 text-sm font-medium transition ${pkg === i ? "bg-white/[0.06] text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  {P.name}
                </button>
              ))}
            </div>
            <div className="p-5">
              <div className="flex items-baseline justify-between">
                <div className="text-3xl font-semibold">${p.price}</div>
                <div className="text-xs text-muted-foreground">USD · ≈ ₹{(p.price * 83).toLocaleString()}</div>
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {p.delivery} delivery</span>
                <span className="flex items-center gap-1"><RefreshCw className="h-3 w-3" /> {p.revisions === 99 ? "Unlimited" : p.revisions} revisions</span>
              </div>
              <ul className="mt-5 space-y-2">
                {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm"><Check className="h-4 w-4 text-success mt-0.5 shrink-0" /><span>{f}</span></li>)}
              </ul>
              <Link to="/orders/$id" params={{ id: "o-1042" }} className="mt-5 block">
                <PrimaryButton className="w-full">Continue (${p.price}) <ChevronRight className="h-4 w-4" /></PrimaryButton>
              </Link>
              <Link to="/messages" className="mt-2 block">
                <GhostButton className="w-full"><MessageSquare className="h-4 w-4" /> Contact seller</GhostButton>
              </Link>
              <div className="mt-4 rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-xs text-success flex items-start gap-2">
                <Shield className="h-3.5 w-3.5 mt-0.5" /> Payment held in Camet Escrow until you accept delivery.
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="text-sm font-semibold">Add-ons</h4>
            <div className="mt-3 space-y-2">
              {ADDONS.map((a) => (
                <label key={a.name} className="flex items-center justify-between rounded-lg border border-soft bg-white/[0.03] px-3 py-2.5 text-sm cursor-pointer hover:bg-white/[0.06]">
                  <span className="flex items-center gap-2"><input type="checkbox" className="accent-electric" /> {a.name}</span>
                  <span className="text-muted-foreground">+${a.price}</span>
                </label>
              ))}
            </div>
          </Card>
        </aside>
      </Section>
    </SiteShell>
  );
}
