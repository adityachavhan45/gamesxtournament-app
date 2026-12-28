import { ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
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

/** One game: its name, then its tournaments in a row you swipe left/right (a single one fills the width). */
export function GameTournamentRow({ gameId, items, cardW, label }: GameGroup & { cardW: number; label?: string }) {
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
      {items.length === 1 ? (
        <TournamentCard tournament={items[0]} />
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardW + 12}
          decelerationRate="fast"
          accessibilityLabel={`${label ? `${label} ` : ""}${fullName} tournaments`}
          style={{ marginHorizontal: -16 }}
          contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
        >
          {items.map((t) => (
            <TournamentCard key={t.id} tournament={t} style={{ width: cardW }} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/** Card width in a swipe row: most of the screen, so the next card peeks in (screens use 16px side padding). */
export function useRowCardWidth() {
  const { width } = useWindowDimensions();
  return Math.round((width - 32) * 0.88);
}

/** Tournaments in one swipe row per game (the game added first on top), so every game is visible without scrolling far. */
export function TournamentsByGame({ tournaments, style, label }: { tournaments: Tournament[]; style?: StyleProp<ViewStyle>; label?: string }) {
  const { games } = useGames();
  const cardW = useRowCardWidth();
  const groups = groupByGame(tournaments, games ?? []);
  return (
    <View style={[{ gap: 28 }, style]}>
      {groups.map((g) => (
        <GameTournamentRow key={g.gameId} gameId={g.gameId} items={g.items} cardW={cardW} label={label} />
      ))}
    </View>
  );
}
