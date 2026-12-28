import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SearchX, X } from "lucide-react-native";
import { tournamentsApi } from "@/lib/api";
import { capitalize, teamSizeLabel } from "@/lib/format";
import type { TournamentFilters, TournamentStatus } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { colors, radius } from "@/theme";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Field";
import { Txt } from "@/components/ui/Txt";
import { TournamentCard, TournamentListSkeleton } from "./TournamentCard";
import { TournamentsByGame } from "./TournamentsByGame";

const STATUSES: TournamentStatus[] = ["upcoming", "live", "completed", "cancelled"];
type Param = "game" | "size" | "status" | "price" | "sort";

function pick<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

/** Filters live in the route params (?game=&size=&status=&price=&sort=), same names as the website's URL. */
export function TournamentsExplorer({ refreshKey }: { refreshKey: number }) {
  const params = useLocalSearchParams<Partial<Record<Param, string>>>();
  const { games: allGames } = useGames();

  const filters: TournamentFilters = {
    game: /^[a-z0-9]{2,20}$/.test(params.game ?? "") ? params.game : undefined,
    teamSize: Number(params.size) > 0 ? Number(params.size) : undefined,
    status: pick(params.status, STATUSES),
    price: pick(params.price, ["free", "paid"] as const),
    sort: pick(params.sort, ["start", "prize"] as const) ?? "start",
  };

  const games = allGames.filter((g) => g.active || g.id === filters.game);
  const selected = games.find((g) => g.id === filters.game);
  const teamSizes = selected ? selected.teamSizes : [...new Set(games.flatMap((g) => g.teamSizes))].sort((a, b) => a - b);

  const { data, initialLoading, loading } = useApi(() => tournamentsApi.list(filters), `${JSON.stringify(filters)}:${refreshKey}`, { cacheKey: cacheKeys.tournaments(filters) });

  function update(name: Param, value: string) {
    router.setParams({ [name]: value && !(name === "sort" && value === "start") ? value : undefined });
  }
  const clear = () => router.setParams({ game: undefined, size: undefined, status: undefined, price: undefined, sort: undefined });
  const hasFilters = !!(filters.game || filters.teamSize || filters.status || filters.price);

  return (
    <View style={{ gap: 18 }}>
      <View accessibilityRole="search" accessibilityLabel="Filter tournaments" style={{ gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 12 }}>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Select label="Game" value={filters.game ?? ""} onChange={(v) => update("game", v)} placeholder="All games" options={games.map((g) => ({ value: g.id, label: g.name }))} />
          <Select label="Team size" value={filters.teamSize ? String(filters.teamSize) : ""} onChange={(v) => update("size", v)} placeholder="Any size" options={teamSizes.map((n) => ({ value: String(n), label: teamSizeLabel(n) }))} />
        </View>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Select label="Status" value={filters.status ?? ""} onChange={(v) => update("status", v)} placeholder="Any status" options={STATUSES.map((s) => ({ value: s, label: capitalize(s) }))} />
          <Select
            label="Entry"
            value={filters.price ?? ""}
            onChange={(v) => update("price", v)}
            placeholder="Free & paid"
            options={[
              { value: "free", label: "Free" },
              { value: "paid", label: "Paid" },
            ]}
          />
        </View>
        <Select
          label="Sort by"
          value={filters.sort ?? "start"}
          onChange={(v) => update("sort", v)}
          options={[
            { value: "start", label: "Start time" },
            { value: "prize", label: "Prize pool" },
          ]}
        />
      </View>

      <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 36 }}>
        <Txt size={14} color="muted">
          {initialLoading ? "Loading…" : `${data?.length ?? 0} tournament${data?.length === 1 ? "" : "s"}`}
        </Txt>
        {hasFilters ? (
          <Button variant="ghost" size="sm" icon={<X size={16} color={colors.muted} />} onPress={clear}>
            Clear filters
          </Button>
        ) : null}
      </View>

      {initialLoading ? (
        <TournamentListSkeleton />
      ) : !data?.length ? (
        <EmptyState
          icon={<SearchX size={24} color={colors.muted} />}
          title="No tournaments match these filters"
          description="Try a different game or mode, or clear the filters."
          action={
            hasFilters ? (
              <Button variant="outline" onPress={clear}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : filters.game ? (
        <View style={{ gap: 16, opacity: loading ? 0.6 : 1 }}>
          {data.map((t) => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </View>
      ) : (
        // All games: one section per game, the game added first on top.
        <TournamentsByGame tournaments={data} style={{ opacity: loading ? 0.6 : 1 }} />
      )}
    </View>
  );
}
