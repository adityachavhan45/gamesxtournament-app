import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { tournamentsApi } from "@/lib/api";
import { readCache } from "@/lib/api/cache";
import { cacheKeys } from "@/lib/api/cacheKeys";
import type { LiveTournamentState, Result, Tournament } from "@/lib/types";

/** Upcoming tournaments starting within this window are polled at the full rate (slots fill, room is released). */
const SOON_MS = 30 * 60_000;
/** Poll interval for upcoming tournaments further away (slot counts still update). */
const UPCOMING_MS = 15_000;
/** Poll interval for completed/cancelled tournaments (results can still be corrected by an admin). */
const ENDED_MS = 30_000;

type State = LiveTournamentState & { id: string | null };

/** What this session already knows about the tournament (e.g. from the list it was opened from). */
function fromCache(id: string): State | null {
  const tournament = readCache<Tournament>(cacheKeys.tournament(id));
  if (!tournament) return null;
  const results = readCache<Result[]>(cacheKeys.results(id));
  // Without known results only an upcoming tournament can be shown at once (it has none yet).
  if (!results && tournament.status !== "upcoming") return null;
  return {
    id,
    tournament,
    results: results ?? [],
    isLive: tournament.status === "live",
    roomReleased: !!tournament.roomId,
    lastUpdated: null,
    loading: false,
  };
}

/**
 * Tournament + results from the backend, re-read while the screen is open: every `intervalMs` (5 s) when it's
 * live or starts within 30 min, less often otherwise. The next read starts only after the previous one ended,
 * and polling pauses while the app is in the background (it refreshes as soon as the app is back).
 */
export function useLiveTournament(id: string, { intervalMs = 5000 }: { intervalMs?: number } = {}): LiveTournamentState & { refresh: () => void } {
  const [state, setState] = useState<State>(
    () =>
      fromCache(id) ?? {
        id: null,
        tournament: null,
        results: [],
        isLive: false,
        roomReleased: false,
        lastUpdated: null,
        loading: true,
      },
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let last: Tournament | null = null;

    function nextDelay() {
      if (!last || last.status === "live") return intervalMs;
      if (last.status === "upcoming") return new Date(last.startTime).getTime() - Date.now() <= SOON_MS ? intervalMs : Math.max(intervalMs, UPCOMING_MS);
      return Math.max(intervalMs, ENDED_MS);
    }

    function schedule() {
      clearTimeout(timer);
      if (active && AppState.currentState === "active") timer = setTimeout(poll, nextDelay());
    }

    async function poll() {
      if (running) return;
      running = true;
      try {
        const snap = await tournamentsApi.getLiveSnapshot(id);
        if (!active) return;
        last = snap.tournament;
        setState({
          id,
          tournament: snap.tournament,
          results: snap.results,
          isLive: snap.tournament?.status === "live",
          roomReleased: !!snap.tournament?.roomId,
          lastUpdated: Date.now(),
          loading: false,
        });
      } catch {
        /* keep last good state; next tick retries */
      } finally {
        running = false;
        schedule();
      }
    }

    const sub = AppState.addEventListener("change", (s) => {
      clearTimeout(timer);
      if (s === "active") void poll();
    });
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
      sub.remove();
    };
  }, [id, intervalMs, tick]);

  const { id: stateId, ...rest } = state;
  return { ...rest, loading: stateId !== id, refresh: () => setTick((t) => t + 1) };
}
