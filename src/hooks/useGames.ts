import { useSyncExternalStore } from "react";
import { gamesApi } from "@/lib/api";
import type { Game } from "@/lib/types";

/** Shared, cached list of all games (incl. inactive) so labels resolve everywhere. */
interface GamesState {
  games: Game[] | null;
  failed: boolean;
}

let state: GamesState = { games: null, failed: false };
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: GamesState) {
  state = next;
  listeners.forEach((l) => l());
}

function load() {
  if (!inflight) {
    inflight = gamesApi
      .list(true)
      .then((games) => emit({ games, failed: false }))
      .catch(() => {
        inflight = null;
        emit({ games: state.games, failed: true });
      });
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => {
    listeners.delete(l);
  };
}

const getSnapshot = () => state;

/** Re-reads the list (pull to refresh). */
export function invalidateGames() {
  inflight = null;
  load();
}

export function useGames() {
  const { games, failed } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const all = games ?? [];
  return {
    loading: games === null && !failed,
    /** true when the games couldn't be loaded (e.g. no internet). */
    error: games === null && failed,
    retry: invalidateGames,
    games: all,
    activeGames: all.filter((g) => g.active),
    getGame: (id: string) => games?.find((g) => g.id === id),
  };
}
