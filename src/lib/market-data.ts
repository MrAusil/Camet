// DEPRECATED — re-exports from constants. All fake order/collection/story
// data has been removed. Hub list is preserved as static product config;
// per-hub stats now come from the hubs service. Migrate imports to
// "@/constants" and "@/services" over time.

import type { CampusHub, Order } from "@/types";
import {
  CAMPUS_DIRECTORY,
  ORDER_STATE_META,
  ORDER_STATES as ORDER_STATE_KEYS,
  PRICING_PLANS,
  SERVICE_CATEGORIES,
} from "@/constants";

export const CATEGORIES = SERVICE_CATEGORIES.map((c) => ({ ...c, count: undefined as number | undefined }));

export const COLLECTIONS: Array<{
  id: string;
  title: string;
  count: number;
  accent: string;
  curator: string;
}> = [];

export const ORDER_STATES = ORDER_STATE_KEYS.map((key) => ({
  key,
  color: ORDER_STATE_META[key].color,
  desc: ORDER_STATE_META[key].desc,
}));

export const SAMPLE_ORDERS: Order[] = [];

export const PLANS = PRICING_PLANS.map((p) => ({ ...p, features: [...p.features] }));

// Authoritative campus list. Stats come from hubsService — undefined
// until the backend reports them.
export const HUBS: CampusHub[] = CAMPUS_DIRECTORY.map((c) => ({
  slug: c.slug,
  name: c.name,
  short: c.short,
  color: c.color,
}));

export const SUCCESS_STORIES: Array<{
  name: string;
  handle: string;
  campus: string;
  earned: string;
  year: string;
  quote: string;
  color: string;
}> = [];
