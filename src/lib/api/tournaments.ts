import { ApiError, api, orNull, query, seg } from "./http";
import type { JoinInput, PublicStats, Registration, Result, Tournament, TournamentFilters } from "../types";

/** The app has its own tournaments (Admin > Mobile app); the website's never show here. Tournaments, results, stats and registrations from the backend. Joining pays the entry fee from the wallet. */
export async function list(filters: TournamentFilters = {}): Promise<Tournament[]> {
  const { tournaments } = await api<{ tournaments: Tournament[] }>(`/app/tournaments${query({ ...filters })}`);
  return tournaments;
}

export async function getById(id: string): Promise<Tournament | null> {
  const r = await orNull(api<{ tournament: Tournament }>(`/app/tournaments/${seg(id)}`));
  return r ? r.tournament : null;
}

export async function getRegisteredTeams(id: string): Promise<Pick<Registration, "id" | "teamName" | "players">[]> {
  const { teams } = await api<{ teams: Pick<Registration, "id" | "teamName" | "players">[] }>(`/app/tournaments/${seg(id)}/teams`);
  return teams;
}

/** My registration + room details (only once released, 15 min before start). null when not joined / logged out. */
export interface MyTournamentEntry {
  registration: Registration;
  room: { roomId: string; roomPass: string } | null;
}

export async function myRegistration(id: string): Promise<MyTournamentEntry | null> {
  try {
    const r = await api<{ registration: Registration | null; room: MyTournamentEntry["room"] }>(`/app/tournaments/${seg(id)}/my-registration`);
    return r.registration ? { registration: r.registration, room: r.room } : null;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return null;
    throw e;
  }
}

/** Joins and pays the entry fee from the wallet. Returns the new registration and wallet balance. */
export async function join(id: string, input: JoinInput): Promise<{ registration: Registration; balance: number }> {
  return api<{ registration: Registration; balance: number }>(`/app/tournaments/${seg(id)}/join`, { method: "POST", json: input });
}

export async function getResults(id: string): Promise<Result[]> {
  const r = await orNull(api<{ results: Result[] }>(`/app/tournaments/${seg(id)}/results`));
  return r?.results ?? [];
}

/** Current tournament + results, polled by useLiveTournament. */
export async function getLiveSnapshot(id: string): Promise<{ tournament: Tournament | null; results: Result[] }> {
  const tournament = await getById(id);
  return { tournament, results: tournament ? await getResults(id) : [] };
}

export async function publicStats(): Promise<PublicStats> {
  const { stats } = await api<{ stats: PublicStats }>("/app/tournaments/stats");
  return stats;
}
