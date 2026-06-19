import { Card } from "./Primitives";
import { Star, Clock, Zap, CheckCircle2, Heart, ArrowUpRight } from "lucide-react";

export interface Gig {
  id: string;
  title: string;
  category: string;
  author: { name: string; college: string; initials: string; color: string };
  rating: number;
  reviews: number;
  price: number;
  delivery: string;
  tags: string[];
}

// Deterministic pseudo-random trust signals from id
function trust(id: string) {
  const seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const responseMin = 10 + (seed % 50);
  const completion = 92 + (seed % 8);
  const available = seed % 4 !== 0;
  const ordersWeek = 3 + (seed % 18);
  return { responseMin, completion, available, ordersWeek };
}

export function GigCard({ gig }: { gig: Gig }) {
  const t = trust(gig.id);
  return (
    <Card
      className="p-0"
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        (e.currentTarget as HTMLElement).style.setProperty("--x", `${e.clientX - r.left}px`);
        (e.currentTarget as HTMLElement).style.setProperty("--y", `${e.clientY - r.top}px`);
      }}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <div
          className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
          style={{
            background: `linear-gradient(135deg, ${gig.author.color}, oklch(0.2 0.02 265))`,
          }}
        />
        <div className="absolute inset-0 bg-dotgrid opacity-30" />

        {/* Quick actions — reveal on hover */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition duration-300">
          <button
            aria-label="Save gig"
            className="grid h-8 w-8 place-items-center rounded-full bg-black/50 backdrop-blur border border-white/10 text-white hover:bg-black/70 press"
          >
            <Heart className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Open gig"
            className="grid h-8 w-8 place-items-center rounded-full bg-white text-background hover:bg-white/90 press"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="rounded-full bg-black/40 backdrop-blur px-2.5 py-1 text-[11px] text-white/90 border border-white/10">
            {gig.category}
          </span>
          <span className="rounded-full bg-black/40 backdrop-blur px-2.5 py-1 text-[11px] text-white/90 border border-white/10 flex items-center gap-1">
            <Clock className="h-3 w-3" /> {gig.delivery}
          </span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2.5">
          <div
            className="relative h-7 w-7 rounded-full grid place-items-center text-[11px] font-semibold text-white"
            style={{ background: gig.author.color }}
          >
            {gig.author.initials}
            {t.available && (
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-background"
                title="Available now"
              />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate flex items-center gap-1">
              {gig.author.name}
              <CheckCircle2 className="h-3 w-3 text-electric shrink-0" aria-label="Verified" />
            </div>
            <div className="text-[11px] text-muted-foreground truncate">{gig.author.college}</div>
          </div>
        </div>

        <h3 className="mt-3 text-[15px] font-medium leading-snug line-clamp-2 min-h-[44px]">
          {gig.title}
        </h3>

        {/* Trust signals row */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Zap className="h-3 w-3 text-warning" />
            Responds in ~{t.responseMin}m
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-success" />
            {t.completion}% completion
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-soft">
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            <span className="font-medium">{gig.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({gig.reviews})</span>
            <span className="mx-2 text-muted-foreground/40">·</span>
            <span className="text-[11px] text-muted-foreground">{t.ordersWeek} this week</span>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">From</div>
            <div className="text-base font-semibold text-gradient-brand">${gig.price}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export const sampleGigs: Gig[] = [
  { id: "1", title: "Pixel-perfect landing pages built in Next.js + Tailwind", category: "Web Development", author: { name: "Aarav K.", college: "IIT Bombay", initials: "AK", color: "oklch(0.55 0.18 250)" }, rating: 4.9, reviews: 127, price: 89, delivery: "3d", tags: ["React", "Next.js"] },
  { id: "2", title: "Premium SaaS UI/UX design with Figma prototypes", category: "UI/UX Design", author: { name: "Sara M.", college: "Stanford", initials: "SM", color: "oklch(0.55 0.22 295)" }, rating: 5.0, reviews: 84, price: 120, delivery: "5d", tags: ["Figma"] },
  { id: "3", title: "Cinematic YouTube video editing with motion graphics", category: "Video Editing", author: { name: "Diego P.", college: "NYU", initials: "DP", color: "oklch(0.55 0.2 25)" }, rating: 4.8, reviews: 56, price: 65, delivery: "4d", tags: ["AE"] },
  { id: "4", title: "Brand & product photography for campus startups", category: "Photography", author: { name: "Mei L.", college: "UCLA", initials: "ML", color: "oklch(0.55 0.17 160)" }, rating: 4.9, reviews: 41, price: 45, delivery: "2d", tags: ["Photo"] },
  { id: "5", title: "Long-form blog & SEO content that ranks on Google", category: "Content Writing", author: { name: "Noah W.", college: "Cambridge", initials: "NW", color: "oklch(0.55 0.17 80)" }, rating: 4.7, reviews: 213, price: 35, delivery: "3d", tags: ["SEO"] },
  { id: "6", title: "1:1 tutoring in algorithms, ML and system design", category: "Tutoring", author: { name: "Priya R.", college: "BITS Pilani", initials: "PR", color: "oklch(0.6 0.18 200)" }, rating: 4.9, reviews: 98, price: 25, delivery: "1d", tags: ["DSA"] },
  { id: "7", title: "Mobile app development — React Native + Expo", category: "Web Development", author: { name: "Leo H.", college: "ETH Zürich", initials: "LH", color: "oklch(0.55 0.18 260)" }, rating: 4.8, reviews: 72, price: 150, delivery: "7d", tags: ["RN"] },
  { id: "8", title: "Modern brand identity & logo system for startups", category: "UI/UX Design", author: { name: "Ava T.", college: "RISD", initials: "AT", color: "oklch(0.6 0.22 320)" }, rating: 5.0, reviews: 39, price: 180, delivery: "6d", tags: ["Brand"] },
];
