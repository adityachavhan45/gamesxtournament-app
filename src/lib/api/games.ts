import { api, orNull, seg } from "./http";
import { writeCache } from "./cache";
import { cacheKeys } from "./cacheKeys";
import type { Game } from "../types";

/** Games shown to players (active only unless `includeInactive`), sorted by name. */
export async function list(includeInactive = false): Promise<Game[]> {
  const { games } = await api<{ games: Game[] }>(`/games${includeInactive ? "?all=1" : ""}`);
  // Opening a game from a list then shows it at once (its page still re-reads it).
  writeCache(games.flatMap((g) => [[cacheKeys.game(g.slug || g.id), g] as const, [cacheKeys.game(g.id), g] as const]));
  return games;
}

export async function getById(id: string): Promise<Game | null> {
  const r = await orNull(api<{ game: Game }>(`/games/${seg(id)}`));
  return r?.game ?? null;
}

/** Upcoming + live app tournaments per game. */
export async function tournamentCounts(): Promise<Record<string, number>> {
  const { counts } = await api<{ counts: Record<string, number> }>("/app/games/counts");
  return counts;
}
