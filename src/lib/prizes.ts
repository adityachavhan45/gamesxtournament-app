import { formatINR } from "./format";
import type { Result, Tournament } from "./types";

type PrizeInfo = Pick<Tournament, "prizePool" | "survivalBased" | "killBased" | "perKillPrize">;

/** What to show where a tournament's prize is summed up. `extra` is set only when both prize types are on. */
export function prizeHeadline(t: PrizeInfo): { label: string; value: string; extra?: string } {
  if (t.killBased && !t.survivalBased) return { label: "Per kill", value: formatINR(t.perKillPrize) };
  return { label: "Prize pool", value: formatINR(t.prizePool), extra: t.killBased ? `+ ${formatINR(t.perKillPrize)}/kill` : undefined };
}

export function prizeTypeLabel(t: Pick<Tournament, "survivalBased" | "killBased">): string {
  if (t.survivalBased && t.killBased) return "Survival + Kill based";
  return t.killBased ? "Kill based" : "Survival based";
}

/** "7 kills × ₹10" for a saved result that won by kills, using the rate it was saved with. */
export function killPrizeNote(r: Pick<Result, "kills" | "killPrize">): string | null {
  if (!r.killPrize || !r.kills) return null;
  return `${r.kills} ${r.kills === 1 ? "kill" : "kills"} × ${formatINR(r.killPrize / r.kills)}`;
}

/** Admins type ranks by hand ("2th", "3"); show a correct ordinal for plain numbers, leave ranges like "4-10" alone. */
export function rankLabel(rank: string) {
  const m = /^\s*(\d+)\s*(st|nd|rd|th)?\s*$/i.exec(rank);
  if (!m) return rank;
  const n = Number(m[1]);
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}
