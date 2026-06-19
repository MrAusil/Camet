// Static product configuration — legitimate constants that ship with
// the frontend (not user data). Categories, pricing tiers, level
// definitions, and navigation commands live here.

import type { OrderState, VerificationKind } from "@/types";

export const SERVICE_CATEGORIES = [
  { slug: "design", name: "Design & Branding", color: "oklch(0.66 0.24 295)", icon: "✦" },
  { slug: "dev", name: "Development", color: "oklch(0.72 0.19 250)", icon: "{}" },
  { slug: "video", name: "Video & Motion", color: "oklch(0.62 0.21 25)", icon: "▶" },
  { slug: "writing", name: "Writing & Translation", color: "oklch(0.78 0.16 80)", icon: "✎" },
  { slug: "marketing", name: "Marketing & Growth", color: "oklch(0.7 0.18 160)", icon: "↗" },
  { slug: "ai", name: "AI & Automation", color: "oklch(0.68 0.22 320)", icon: "✺" },
  { slug: "tutoring", name: "Tutoring & Mentorship", color: "oklch(0.7 0.17 200)", icon: "◇" },
  { slug: "research", name: "Research & Data", color: "oklch(0.68 0.16 140)", icon: "△" },
] as const;

export const ORDER_STATE_META: Record<
  OrderState,
  { color: string; tone: "default" | "info" | "success" | "warning" | "danger"; desc: string }
> = {
  Draft: { color: "oklch(0.7 0.02 265)", tone: "default", desc: "Brief in progress" },
  "Pending Payment": { color: "oklch(0.78 0.16 80)", tone: "warning", desc: "Awaiting escrow" },
  Active: { color: "oklch(0.72 0.19 250)", tone: "info", desc: "Work in progress" },
  "Milestone Pending": { color: "oklch(0.72 0.19 250)", tone: "info", desc: "Milestone review" },
  "Revision Requested": { color: "oklch(0.7 0.18 35)", tone: "warning", desc: "Client feedback" },
  Delivered: { color: "oklch(0.68 0.22 320)", tone: "info", desc: "Awaiting acceptance" },
  Completed: { color: "oklch(0.7 0.18 160)", tone: "success", desc: "Funds released" },
  Cancelled: { color: "oklch(0.55 0.02 265)", tone: "default", desc: "Cancelled" },
  Refunded: { color: "oklch(0.55 0.02 265)", tone: "default", desc: "Refunded" },
  Disputed: { color: "oklch(0.62 0.23 25)", tone: "danger", desc: "Under review" },
};

export const ORDER_STATES = Object.keys(ORDER_STATE_META) as OrderState[];

export const PRICING_PLANS = [
  {
    name: "Free",
    price: 0,
    tag: "Get started",
    features: [
      "Up to 3 active gigs",
      "Standard search rank",
      "Community access",
      "5% platform fee",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: 299,
    tag: "For serious freelancers",
    features: [
      "Unlimited gigs",
      "Priority placement",
      "Advanced analytics",
      "Profile boost (3/mo)",
      "3% platform fee",
      "Featured talent eligibility",
    ],
    cta: "Go Pro",
    highlight: true,
  },
  {
    name: "Elite",
    price: 899,
    tag: "For top earners & teams",
    features: [
      "Everything in Pro",
      "Animated profile frame",
      "Direct intros to founders",
      "Dedicated success manager",
      "2% platform fee",
      "Premium API access",
    ],
    cta: "Become Elite",
    highlight: false,
  },
] as const;

export const REPUTATION_LEVELS = [
  { n: 1, name: "Explorer", color: "oklch(0.72 0.17 200)", unlocks: ["Public profile", "Apply to gigs"] },
  { n: 2, name: "Builder", color: "oklch(0.72 0.19 250)", unlocks: ["Custom gig cover", "Priority in search"] },
  { n: 3, name: "Creator", color: "oklch(0.66 0.24 295)", unlocks: ["Verified ribbon", "Featured slots"] },
  { n: 4, name: "Innovator", color: "oklch(0.82 0.17 80)", unlocks: ["Animated profile frame", "Lower fees"] },
  { n: 5, name: "Legend", color: "oklch(0.85 0.2 60)", unlocks: ["Legend crown", "Direct intros to founders"] },
] as const;

export const COMMAND_ACTIONS = [
  { id: "create-gig", label: "Create a new gig", to: "/gigs/new", hint: "G N", group: "Create" },
  { id: "create-proj", label: "Post a startup project", to: "/startups", hint: "P N", group: "Create" },
  { id: "search-talent", label: "Search talent", to: "/talent", hint: "/", group: "Search" },
  { id: "search-svc", label: "Search services", to: "/marketplace", hint: "/", group: "Search" },
  { id: "go-messages", label: "Open Messages", to: "/messages", hint: "G M", group: "Go to" },
  { id: "go-earnings", label: "Open Earnings", to: "/earnings", hint: "G E", group: "Go to" },
  { id: "go-dashboard", label: "Open Dashboard", to: "/dashboard", hint: "G D", group: "Go to" },
  { id: "go-community", label: "Open Community", to: "/community", hint: "G C", group: "Go to" },
  { id: "go-analytics", label: "Open Analytics", to: "/analytics", hint: "G A", group: "Go to" },
  { id: "go-ai", label: "Ask Camet AI", to: "/ai", hint: "G I", group: "Go to" },
] as const;

// Authoritative campus list (config, not user-generated data).
export const CAMPUS_DIRECTORY = [
  { slug: "iit-delhi", name: "IIT Delhi", short: "IITD", color: "oklch(0.72 0.19 250)" },
  { slug: "iit-bombay", name: "IIT Bombay", short: "IITB", color: "oklch(0.66 0.24 295)" },
  { slug: "bits-pilani", name: "BITS Pilani", short: "BITS", color: "oklch(0.78 0.16 80)" },
  { slug: "dtu", name: "DTU", short: "DTU", color: "oklch(0.7 0.18 160)" },
  { slug: "nit-trichy", name: "NIT Trichy", short: "NITT", color: "oklch(0.68 0.22 320)" },
  { slug: "bhu", name: "BHU", short: "BHU", color: "oklch(0.62 0.21 25)" },
  { slug: "iiit-h", name: "IIIT Hyderabad", short: "IIITH", color: "oklch(0.7 0.17 200)" },
  { slug: "iisc", name: "IISc", short: "IISc", color: "oklch(0.68 0.16 140)" },
] as const;

export const VERIFICATION_KINDS: VerificationKind[] = [
  "Verified Student",
  "Top Freelancer",
  "Top Client",
  "Startup Founder",
  "Campus Ambassador",
  "Research Contributor",
];

// Catalogue of achievements available on the platform. The "unlocked"
// flag is sourced from the backend per-user via achievementsService.
export const ACHIEVEMENT_CATALOG = [
  { id: "first-gig", name: "First Gig", description: "Publish your very first gig on Camet.", rarity: "Common", icon: "🚀", reward: "+50 XP" },
  { id: "first-1000", name: "First ₹1,000 Earned", description: "Make your first ₹1,000 on the platform.", rarity: "Common", icon: "💸", reward: "+100 XP" },
  { id: "top-rated", name: "Top Rated", description: "Earn 25 five-star reviews.", rarity: "Rare", icon: "⭐", reward: "Profile glow" },
  { id: "ten-projects", name: "10 Projects Completed", description: "Deliver 10 projects end-to-end.", rarity: "Rare", icon: "📦", reward: "Verified ribbon" },
  { id: "startup-collab", name: "Startup Collaborator", description: "Ship something with a student startup.", rarity: "Epic", icon: "🛠", reward: "Founder badge" },
  { id: "hackathon-winner", name: "Hackathon Winner", description: "Win a campus hackathon listed on Camet.", rarity: "Epic", icon: "🏆", reward: "Animated frame" },
  { id: "community-helper", name: "Community Helper", description: "Answer 50 questions in Community.", rarity: "Rare", icon: "🤝", reward: "Helper aura" },
  { id: "campus-legend", name: "Campus Legend", description: "Reach Level 5 on the reputation ladder.", rarity: "Legendary", icon: "👑", reward: "Legend crown" },
] as const;
