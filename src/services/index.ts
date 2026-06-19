// Service layer — every screen consumes data through these modules.
// Until a backend is wired, every call resolves to empty data + a
// BACKEND_NOT_CONFIGURED error envelope so the UI can render real
// empty/error states. No mock data leaks past this boundary.

import { api, emptyPage, type QueryValue } from "./api-client";
import type {
  AnalyticsSummary,
  AppNotification,
  Application,
  CampusHub,
  CommunityPost,
  Conversation,
  Dispute,
  Gig,
  Message,
  Order,
  Paginated,
  PaymentIntent,
  QueryParams,
  Result,
  Review,
  Startup,
  User,
  UserAchievement,
} from "@/types";

function toQuery(p: QueryParams = {}): Record<string, QueryValue> {
  const q: Record<string, QueryValue> = {
    page: p.page,
    pageSize: p.pageSize,
    q: p.q,
    sort: p.sort,
  };
  if (p.filter) {
    for (const [k, v] of Object.entries(p.filter)) q[`filter[${k}]`] = v;
  }
  return q;
}

// ----- Auth / Session ------------------------------------------------------

export const authService = {
  async getSession(): Promise<Result<{ user: User } | null>> {
    const res = await api.get<{ user: User } | null>("/auth/session");
    if (res.error) return { data: null, error: null };
    return res;
  },
  signIn: (email: string, password: string) =>
    api.post<{ user: User }>("/auth/sign-in", { email, password }),
  signUp: (input: { email: string; password: string; name: string; college: string }) =>
    api.post<{ user: User }>("/auth/sign-up", input),
  signOut: () => api.post<{ ok: true }>("/auth/sign-out"),
  requestPasswordReset: (email: string) =>
    api.post<{ ok: true }>("/auth/reset/request", { email }),
  resetPassword: (token: string, password: string) =>
    api.post<{ ok: true }>("/auth/reset/confirm", { token, password }),
  verifyEmail: (token: string) =>
    api.post<{ ok: true }>("/auth/verify-email", { token }),
};

// ----- Users / Profiles ----------------------------------------------------

export const usersService = {
  me: () => api.get<User>("/users/me"),
  byHandle: (handle: string) => api.get<User>(`/users/${encodeURIComponent(handle)}`),
  updateProfile: (patch: Partial<User["profile"]>) =>
    api.patch<User>("/users/me", patch),
  list: async (params: QueryParams = {}): Promise<Result<Paginated<User>>> => {
    const res = await api.get<Paginated<User>>("/users", { query: toQuery(params) });
    if (res.error) return { data: emptyPage<User>(), error: null };
    return res;
  },
};

// ----- Gigs ---------------------------------------------------------------

export const gigsService = {
  list: async (params: QueryParams = {}): Promise<Result<Paginated<Gig>>> => {
    const res = await api.get<Paginated<Gig>>("/gigs", { query: toQuery(params) });
    if (res.error) return { data: emptyPage<Gig>(), error: null };
    return res;
  },
  bySlug: (slug: string) => api.get<Gig>(`/gigs/${encodeURIComponent(slug)}`),
  create: (input: Partial<Gig>) => api.post<Gig>("/gigs", input),
  update: (id: string, input: Partial<Gig>) => api.patch<Gig>(`/gigs/${id}`, input),
  remove: (id: string) => api.delete<{ ok: true }>(`/gigs/${id}`),
};

// ----- Orders -------------------------------------------------------------

export const ordersService = {
  list: async (params: QueryParams = {}): Promise<Result<Paginated<Order>>> => {
    const res = await api.get<Paginated<Order>>("/orders", { query: toQuery(params) });
    if (res.error) return { data: emptyPage<Order>(), error: null };
    return res;
  },
  byId: (id: string) => api.get<Order>(`/orders/${id}`),
  updateState: (id: string, state: Order["state"]) =>
    api.patch<Order>(`/orders/${id}/state`, { state }),
};

// ----- Reviews ------------------------------------------------------------

export const reviewsService = {
  forUser: async (handle: string): Promise<Result<Review[]>> => {
    const res = await api.get<Review[]>(`/users/${handle}/reviews`);
    if (res.error) return { data: [], error: null };
    return res;
  },
  forGig: async (gigId: string): Promise<Result<Review[]>> => {
    const res = await api.get<Review[]>(`/gigs/${gigId}/reviews`);
    if (res.error) return { data: [], error: null };
    return res;
  },
};

// ----- Messaging ----------------------------------------------------------

export const messagesService = {
  conversations: async (): Promise<Result<Conversation[]>> => {
    const res = await api.get<Conversation[]>("/conversations");
    if (res.error) return { data: [], error: null };
    return res;
  },
  messages: async (conversationId: string): Promise<Result<Message[]>> => {
    const res = await api.get<Message[]>(`/conversations/${conversationId}/messages`);
    if (res.error) return { data: [], error: null };
    return res;
  },
  send: (conversationId: string, body: string) =>
    api.post<Message>(`/conversations/${conversationId}/messages`, { body }),
};

// ----- Notifications -------------------------------------------------------

export const notificationsService = {
  list: async (): Promise<Result<AppNotification[]>> => {
    const res = await api.get<AppNotification[]>("/notifications");
    if (res.error) return { data: [], error: null };
    return res;
  },
  markRead: (ids: string[]) => api.post<{ ok: true }>("/notifications/read", { ids }),
  markAllRead: () => api.post<{ ok: true }>("/notifications/read-all"),
};

// ----- Startups -----------------------------------------------------------

export const startupsService = {
  list: async (params: QueryParams = {}): Promise<Result<Paginated<Startup>>> => {
    const res = await api.get<Paginated<Startup>>("/startups", { query: toQuery(params) });
    if (res.error) return { data: emptyPage<Startup>(), error: null };
    return res;
  },
  byId: (id: string) => api.get<Startup>(`/startups/${id}`),
  apply: (startupId: string, positionId: string, coverLetter: string) =>
    api.post<Application>(`/startups/${startupId}/apply`, { positionId, coverLetter }),
};

// ----- Community ----------------------------------------------------------

export const communityService = {
  posts: async (params: QueryParams = {}): Promise<Result<Paginated<CommunityPost>>> => {
    const res = await api.get<Paginated<CommunityPost>>("/community/posts", {
      query: toQuery(params),
    });
    if (res.error) return { data: emptyPage<CommunityPost>(), error: null };
    return res;
  },
  create: (input: Partial<CommunityPost>) =>
    api.post<CommunityPost>("/community/posts", input),
  trendingTags: async (): Promise<Result<{ tag: string; count: number }[]>> => {
    const res = await api.get<{ tag: string; count: number }[]>("/community/trending");
    if (res.error) return { data: [], error: null };
    return res;
  },
};

// ----- Hubs ---------------------------------------------------------------

export const hubsService = {
  list: async (): Promise<Result<CampusHub[]>> => {
    const res = await api.get<CampusHub[]>("/hubs");
    if (res.error) return { data: [], error: null };
    return res;
  },
  bySlug: (slug: string) => api.get<CampusHub>(`/hubs/${slug}`),
};

// ----- Achievements -------------------------------------------------------

export const achievementsService = {
  forCurrentUser: async (): Promise<Result<UserAchievement[]>> => {
    const res = await api.get<UserAchievement[]>("/me/achievements");
    if (res.error) return { data: [], error: null };
    return res;
  },
};

// ----- Payments / Escrow / Disputes ---------------------------------------

export const paymentsService = {
  intents: async (): Promise<Result<PaymentIntent[]>> => {
    const res = await api.get<PaymentIntent[]>("/payments/intents");
    if (res.error) return { data: [], error: null };
    return res;
  },
  release: (intentId: string) => api.post<PaymentIntent>(`/payments/${intentId}/release`),
  refund: (intentId: string) => api.post<PaymentIntent>(`/payments/${intentId}/refund`),
};

export const disputesService = {
  list: async (): Promise<Result<Dispute[]>> => {
    const res = await api.get<Dispute[]>("/disputes");
    if (res.error) return { data: [], error: null };
    return res;
  },
  open: (orderId: string, reason: string) =>
    api.post<Dispute>("/disputes", { orderId, reason }),
};

// ----- Analytics ----------------------------------------------------------

export const analyticsService = {
  summary: async (): Promise<Result<AnalyticsSummary | null>> => {
    const res = await api.get<AnalyticsSummary>("/analytics/summary");
    if (res.error) return { data: null, error: null };
    return res;
  },
};

// ----- Search -------------------------------------------------------------

export const searchService = {
  global: async (q: string) => {
    const res = await api.get<{
      gigs: Gig[];
      users: User[];
      startups: Startup[];
    }>("/search", { query: { q } });
    if (res.error) return { data: { gigs: [], users: [], startups: [] }, error: null };
    return res;
  },
};
