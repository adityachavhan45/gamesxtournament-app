import { api } from "./http";
import * as tournamentsApi from "./tournaments";
import * as walletApi from "./wallet";
import type { Registration, Result, Tournament, Transaction } from "../types";

export interface MyRegistration {
  registration: Registration;
  /** Includes roomId/roomPass once released for this player. */
  tournament: Tournament;
  result: Result | null;
}

export async function myRegistrations(): Promise<MyRegistration[]> {
  const { registrations } = await api<{ registrations: { registration: Registration; tournament: Tournament }[] }>("/app/me/registrations");
  const rows = await Promise.all(
    registrations.map(async ({ registration, tournament }) => {
      const done = tournament.status === "completed";
      const results = done ? await tournamentsApi.getResults(tournament.id) : [];
      return { registration, tournament, result: results.find((r) => r.teamName === registration.teamName) ?? null };
    }),
  );
  return rows.sort((a, b) => new Date(a.tournament.startTime).getTime() - new Date(b.tournament.startTime).getTime());
}

/** Wallet ledger (deposits, entry fees, prizes, refunds, withdrawals). */
export async function transactions(): Promise<Transaction[]> {
  return (await walletApi.get()).wallet.transactions;
}
