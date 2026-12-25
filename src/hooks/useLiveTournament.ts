import { useEffect, useState } from "react";
import { tournamentsApi } from "@/lib/api";
import type { LiveTournamentState } from "@/lib/types";

/** Tournament + results, re-read every 5 s (same polling as the website). */
export function useLiveTournament(id: string, { intervalMs = 5000 }: { intervalMs?: number } = {}): LiveTournamentState & { refresh: () => void } {
  const [state, setState] = useState<LiveTournamentState & { id: string | null }>({
    id: null,
    tournament: null,
    results: [],
    isLive: false,
    roomReleased: false,
    lastUpdated: null,
    loading: true,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    async function poll() {
      try {
        const snap = await tournamentsApi.getLiveSnapshot(id);
        if (!active) return;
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
      }
    }
    poll();
    const timer = setInterval(poll, intervalMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, intervalMs, tick]);

  const { id: stateId, ...rest } = state;
  return { ...rest, loading: stateId !== id, refresh: () => setTick((t) => t + 1) };
}
