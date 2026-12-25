import type { Href } from "expo-router";
import type { Game, Post, Tournament } from "./types";

/** Same URLs as the website: the SEO slug, with the id as a fallback. The backend accepts either. */
export const gamePath = (g: Pick<Game, "id" | "slug">) => `/games/${encodeURIComponent(g.slug || g.id)}` as Href;
export const tournamentPath = (t: Pick<Tournament, "id" | "slug">) => `/tournaments/${encodeURIComponent(t.slug || t.id)}` as Href;
export const postPath = (p: Pick<Post, "type" | "slug">) => `/${p.type}/${encodeURIComponent(p.slug)}` as Href;
export const leaderboardPath = (t: Pick<Tournament, "id" | "slug">) => `/leaderboard/${encodeURIComponent(t.slug || t.id)}` as Href;

/** Public website URL of a path, for sharing. */
export const webPath = (p: Pick<Post, "type" | "slug">) => `/${p.type}/${p.slug}`;

/**
 * Index routes. Expo Router serves them at "/", "/games", "/blog" and "/news", but its generated route types
 * list them as ".../index", so these are typed by hand.
 */
export const HOME = "/" as Href;
export const GAMES = "/games" as Href;
export const BLOG = "/blog" as Href;
export const NEWS = "/news" as Href;
export const postsIndex = (type: Post["type"]) => (type === "news" ? NEWS : BLOG);
