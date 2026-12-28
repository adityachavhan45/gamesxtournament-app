import { query, seg } from "./http";
import type { PostType, TournamentFilters } from "../types";

/** Cache keys (lib/api/cache) = the API path the matching lib/api function calls. */
export const cacheKeys = {
  tournaments: (filters: TournamentFilters = {}) => `/app/tournaments${query({ ...filters })}`,
  tournament: (id: string) => `/app/tournaments/${seg(id)}`,
  stats: () => "/app/tournaments/stats",
  results: (id: string) => `/app/tournaments/${seg(id)}/results`,
  teams: (id: string) => `/app/tournaments/${seg(id)}/teams`,
  game: (id: string) => `/games/${seg(id)}`,
  gameCounts: () => "/app/games/counts",
  postList: (type: PostType, category: string | undefined, page: number, pageSize: number) => `/posts/${type}${query({ category, page, pageSize })}`,
  postCategories: (type: PostType) => `/posts/${type}/categories`,
  latestPosts: (type: PostType, count: number) => `/posts/${type}/latest${query({ count })}`,
  post: (type: PostType, slug: string) => `/posts/${type}/${seg(slug)}`,
  relatedPosts: (type: PostType, slug: string, count: number) => `/posts/${type}/${seg(slug)}/related${query({ count })}`,
};

/** Home: the hero and the "Upcoming" row share one request. */
export const UPCOMING_FILTERS: TournamentFilters = { status: "upcoming", sort: "start" };
export const LIVE_FILTERS: TournamentFilters = { status: "live" };
export const gameUpcomingFilters = (game: string): TournamentFilters => ({ game, status: "upcoming", sort: "start" });
export const gameLiveFilters = (game: string): TournamentFilters => ({ game, status: "live" });
