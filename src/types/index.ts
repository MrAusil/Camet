// Camet domain types — single source of truth for the data contracts the
// frontend exchanges with the backend. Every component, hook, and service
// imports from this barrel. Keep these types backend-agnostic.

export type ISODateString = string;
export type Currency = "INR" | "USD" | "EUR" | "GBP";
export type ID = string;

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface QueryParams {
  page?: number;
  pageSize?: number;
  q?: string;
  sort?: string;
  filter?: Record<string, string | number | boolean | undefined>;
}

// ----- Identity & Auth -----------------------------------------------------

export type UserRole =
  | "guest"
  | "student"
  | "freelancer"
  | "client"
  | "founder"
  | "ambassador"
  | "moderator"
  | "admin";

export type VerificationKind =
  | "Verified Student"
  | "Top Freelancer"
  | "Top Client"
  | "Startup Founder"
  | "Campus Ambassador"
  | "Research Contributor";

export interface College {
  id: ID;
  slug: string;
  name: string;
  short: string;
  domain?: string;
  city?: string;
  country?: string;
}

export interface TrustMetrics {
  completion: number; // 0–100
  response: number; // 0–100
  deliveryHrs: number;
  projects: number;
  idVerified: boolean;
  skillVerified: boolean;
  portfolioVerified: boolean;
}

export interface Profile {
  handle: string;
  name: string;
  avatarUrl?: string;
  initials: string;
  university: string;
  department: string;
  year: string;
  bio: string;
  skills: string[];
  socials?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
}

export interface User {
  id: ID;
  email: string;
  emailVerified: boolean;
  collegeEmailVerified: boolean;
  roles: UserRole[];
  profile: Profile;
  level: 1 | 2 | 3 | 4 | 5;
  xp: number;
  rep: number;
  verifications: VerificationKind[];
  trust: TrustMetrics;
  createdAt: ISODateString;
}

export interface Session {
  user: User;
  accessTokenExpiresAt: ISODateString;
}

// ----- Gigs / Services -----------------------------------------------------

export interface GigPackage {
  tier: "Basic" | "Standard" | "Premium";
  price: Money;
  deliveryDays: number;
  revisions: number;
  features: string[];
}

export interface Gig {
  id: ID;
  slug: string;
  title: string;
  category: string;
  cover?: string;
  sellerId: ID;
  seller?: Pick<User, "id" | "profile">;
  rating?: number;
  reviewCount?: number;
  startingPrice: Money;
  packages: GigPackage[];
  tags: string[];
  description: string;
  createdAt: ISODateString;
}

// ----- Orders --------------------------------------------------------------

export type OrderState =
  | "Draft"
  | "Pending Payment"
  | "Active"
  | "Milestone Pending"
  | "Revision Requested"
  | "Delivered"
  | "Completed"
  | "Cancelled"
  | "Refunded"
  | "Disputed";

export interface OrderMilestone {
  id: ID;
  title: string;
  amount: Money;
  state: "pending" | "active" | "delivered" | "approved" | "released";
  dueAt?: ISODateString;
}

export interface Order {
  id: ID;
  gigId: ID;
  title: string;
  buyerId: ID;
  sellerId: ID;
  buyerName?: string;
  sellerName?: string;
  amount: Money;
  state: OrderState;
  progress: number;
  dueAt?: ISODateString;
  createdAt: ISODateString;
  milestones: OrderMilestone[];
}

// ----- Reviews -------------------------------------------------------------

export interface Review {
  id: ID;
  orderId: ID;
  authorId: ID;
  authorName: string;
  authorInitials: string;
  rating: 1 | 2 | 3 | 4 | 5;
  body: string;
  createdAt: ISODateString;
}

// ----- Messaging -----------------------------------------------------------

export interface Conversation {
  id: ID;
  participantIds: ID[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: ISODateString;
}

export interface Message {
  id: ID;
  conversationId: ID;
  authorId: ID;
  body: string;
  attachments?: FileAsset[];
  createdAt: ISODateString;
  readAt?: ISODateString;
}

// ----- Notifications -------------------------------------------------------

export type NotificationCategory =
  | "Orders"
  | "Payments"
  | "Messages"
  | "Projects"
  | "Achievements"
  | "Community"
  | "Mentions"
  | "System";

export type NotificationPriority = "low" | "normal" | "high" | "urgent";

export interface AppNotification {
  id: ID;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  body: string;
  href?: string;
  readAt?: ISODateString;
  createdAt: ISODateString;
}

// ----- Achievements --------------------------------------------------------

export type AchievementRarity = "Common" | "Rare" | "Epic" | "Legendary";

export interface AchievementDef {
  id: ID;
  name: string;
  description: string;
  rarity: AchievementRarity;
  icon: string;
  reward?: string;
}

export interface UserAchievement extends AchievementDef {
  unlocked: boolean;
  unlockedAt?: ISODateString;
}

// ----- Startups & Applications --------------------------------------------

export interface StartupPosition {
  id: ID;
  role: string;
  type: string;
  description?: string;
}

export interface StartupRoadmapItem {
  quarter: string;
  goal: string;
  status: "Done" | "Doing" | "Next";
}

export interface StartupUpdate {
  id: ID;
  date: ISODateString;
  title: string;
  body: string;
}

export interface Startup {
  id: ID;
  slug: string;
  name: string;
  tagline: string;
  stage: string;
  founders: string[];
  team: number;
  raised?: string;
  mrr?: string;
  growth?: string;
  positions: StartupPosition[];
  roadmap: StartupRoadmapItem[];
  updates: StartupUpdate[];
}

export interface Application {
  id: ID;
  startupId: ID;
  positionId: ID;
  applicantId: ID;
  status: "submitted" | "reviewing" | "interview" | "offered" | "rejected" | "withdrawn";
  coverLetter?: string;
  createdAt: ISODateString;
}

// ----- Community -----------------------------------------------------------

export type CommunityPostKind =
  | "Announcements"
  | "Opportunities"
  | "Hackathons"
  | "Events"
  | "Research"
  | "Internships"
  | "Discussions"
  | "Meetups";

export interface CommunityPost {
  id: ID;
  kind: CommunityPostKind;
  title: string;
  authorId: ID;
  authorName: string;
  authorInitials: string;
  campus: string;
  excerpt: string;
  createdAt: ISODateString;
  reactionCount: number;
  commentCount: number;
  tag?: string;
}

// ----- Hubs / Campus -------------------------------------------------------

export interface CampusHub {
  slug: string;
  name: string;
  short: string;
  color: string;
  students?: number;
  gigs?: number;
  earnings?: string;
  startups?: number;
}

// ----- Payments / Escrow ---------------------------------------------------

export type PaymentState =
  | "pending"
  | "authorized"
  | "in_escrow"
  | "released"
  | "refunded"
  | "failed"
  | "disputed"
  | "cancelled";

export interface PaymentIntent {
  id: ID;
  orderId: ID;
  amount: Money;
  state: PaymentState;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface EscrowAccount {
  id: ID;
  orderId: ID;
  balance: Money;
  releasedAt?: ISODateString;
  refundedAt?: ISODateString;
}

// ----- Disputes ------------------------------------------------------------

export interface Dispute {
  id: ID;
  orderId: ID;
  openedBy: ID;
  reason: string;
  state: "open" | "in_review" | "resolved" | "escalated" | "closed";
  createdAt: ISODateString;
  resolvedAt?: ISODateString;
}

// ----- Admin / Moderation --------------------------------------------------

export interface AdminReport {
  id: ID;
  subjectType: "user" | "gig" | "order" | "post";
  subjectId: ID;
  reason: string;
  state: "open" | "reviewing" | "actioned" | "dismissed";
  createdAt: ISODateString;
}

// ----- Files / Uploads -----------------------------------------------------

export interface FileAsset {
  id: ID;
  name: string;
  url: string;
  mime: string;
  size: number;
  createdAt: ISODateString;
}

export type UploadState =
  | { kind: "idle" }
  | { kind: "uploading"; progress: number }
  | { kind: "success"; asset: FileAsset }
  | { kind: "error"; message: string };

// ----- Referrals -----------------------------------------------------------

export interface Referral {
  id: ID;
  code: string;
  referrerId: ID;
  referredId?: ID;
  state: "pending" | "completed" | "rewarded";
  createdAt: ISODateString;
}

// ----- Analytics -----------------------------------------------------------

export interface TimeSeriesPoint {
  t: ISODateString;
  v: number;
}

export interface AnalyticsSummary {
  earnings: Money;
  orders: number;
  rating: number;
  responseHrs: number;
  series: TimeSeriesPoint[];
}

// ----- API result envelopes -----------------------------------------------

export type ApiError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

export type Result<T> = { data: T; error: null } | { data: null; error: ApiError };
