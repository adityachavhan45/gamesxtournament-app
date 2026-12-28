import { View, type StyleProp, type ViewStyle } from "react-native";
import { useGames } from "@/hooks/useGames";
import type { Game, Tournament } from "@/lib/types";
import { Txt } from "@/components/ui/Txt";
import { useGameLabel } from "./GameBadge";
import { TournamentCard } from "./TournamentCard";

interface GameGroup {
  gameId: string;
  items: Tournament[];
}

/**
 * Splits tournaments into one group per game, keeping their order inside each group.
 * Groups follow the order the games were added (oldest first); games without a date keep the list's order,
 * unknown games go last. Same rule as the website.
 */
export function groupByGame(tournaments: Tournament[], games: Game[]): GameGroup[] {
  const added = [...games].sort((a, b) => (a.createdAt && b.createdAt ? a.createdAt.localeCompare(b.createdAt) : 0));
  const rank = new Map(added.map((g, i) => [g.id, i]));
  const groups = new Map<string, Tournament[]>();
  for (const t of tournaments) {
    const list = groups.get(t.game);
    if (list) list.push(t);
    else groups.set(t.game, [t]);
  }
  return [...groups]
    .map(([gameId, items]) => ({ gameId, items }))
    .sort((a, b) => (rank.get(a.gameId) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.gameId) ?? Number.MAX_SAFE_INTEGER) || a.gameId.localeCompare(b.gameId));
}

function GameRow({ gameId, items }: GameGroup) {
  const { fullName } = useGameLabel(gameId);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <Txt size={18} weight="semibold" display accessibilityRole="header" style={{ flexShrink: 1 }}>
          {fullName}
        </Txt>
        <Txt size={14} color="muted">
          {items.length} tournament{items.length === 1 ? "" : "s"}
        </Txt>
      </View>
      <View style={{ gap: 16 }}>
        {items.map((t) => (
          <TournamentCard key={t.id} tournament={t} />
        ))}
      </View>
    </View>
  );
}

/** Tournaments in one section per game (the game added first on top). */
export function TournamentsByGame({ tournaments, style }: { tournaments: Tournament[]; style?: StyleProp<ViewStyle> }) {
  const { games } = useGames();
  const groups = groupByGame(tournaments, games ?? []);
  return (
    <View style={[{ gap: 28 }, style]}>
      {groups.map((g) => (
        <GameRow key={g.gameId} gameId={g.gameId} items={g.items} />
      ))}
    </View>
  );
}
