// DEPRECATED — re-exports from constants/services. All fake user data has
// been removed. Components should import from "@/types", "@/constants",
// and "@/services" directly. This file remains only for backward-compat
// with existing imports and will be removed once consumers migrate.

import type {
  AppNotification,
  CommunityPost,
  Startup,
  User,
  UserAchievement,
  VerificationKind,
} from "@/types";
import {
  REPUTATION_LEVELS,
  COMMAND_ACTIONS,
  ACHIEVEMENT_CATALOG,
} from "@/constants";

// ----- Types (re-exported under legacy names) -----------------------------

export type Notification = AppNotification;
export type { CommunityPost } from "@/types";
export type Achievement = UserAchievement;
export type Verification = VerificationKind;
export type CampusUser = User;
export type StartupDetail = Startup;

// ----- Empty user data (backend not wired) --------------------------------

export const MOCK_NOTIFICATIONS: AppNotification[] = [];
export const COMMUNITY_POSTS: CommunityPost[] = [];

// Catalogue of all available achievements (definitions, not user state).
// Every entry is locked until the backend reports otherwise.
export const ACHIEVEMENTS: UserAchievement[] = ACHIEVEMENT_CATALOG.map((a) => ({
  ...a,
  rarity: a.rarity as UserAchievement["rarity"],
  unlocked: false,
}));

// There is no current user until auth wires it. Components must handle null.
export const SAMPLE_USER: User | null = null;
export const SAMPLE_STARTUP: Startup | null = null;

// ----- Config re-exports --------------------------------------------------

export const LEVELS = REPUTATION_LEVELS;
export { COMMAND_ACTIONS };
