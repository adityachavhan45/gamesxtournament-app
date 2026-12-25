import { View } from "react-native";
import { Stack } from "expo-router";
import { Crosshair, Crown, Medal, Trophy } from "lucide-react-native";
import { formatINR, formatIST, formatTimeIST } from "@/lib/format";
import { killPrizeNote } from "@/lib/prizes";
import type { Result } from "@/lib/types";
import { useLiveTournament } from "@/hooks/useLiveTournament";
import { alpha, colors, radius } from "@/theme";
import { Screen } from "@/components/layout/Screen";
import { LiveBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { GameBadge, StatusBadge, TeamSizeBadge } from "./GameBadge";

const podium: Record<number, { color: string; label: string }> = {
  1: { color: colors.gold, label: "1st place" },
  2: { color: colors.silver, label: "2nd place" },
  3: { color: colors.bronze, label: "3rd place" },
};

function RankCell({ rank }: { rank: number }) {
  const p = podium[rank];
  if (!p)
    return (
      <Txt color="muted" tabular>
        #{rank}
      </Txt>
    );
  const Icon = rank === 1 ? Crown : Medal;
  return (
    <View accessible accessibilityLabel={`${p.label}, rank ${rank}`} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Icon size={16} color={p.color} />
      <Txt weight="bold" style={{ color: p.color }}>
        #{rank}
      </Txt>
    </View>
  );
}

function ResultRow({ r, showPoints }: { r: Result; showPoints: boolean }) {
  const p = podium[r.rank];
  const note = killPrizeNote(r);
  return (
    <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: p ? "transparent" : colors.border, backgroundColor: p ? alpha(p.color, 0.1) : colors.surface, padding: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <RankCell rank={r.rank} />
        <Txt size={20} weight="semibold" display tabular>
          {showPoints ? r.totalPoints : r.kills}{" "}
          <Txt size={12} color="muted">
            {showPoints ? "pts" : r.kills === 1 ? "kill" : "kills"}
          </Txt>
        </Txt>
      </View>
      <Txt weight="semibold" style={{ marginTop: 4 }}>
        {r.playerName ?? r.teamName}
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4, marginTop: 8 }}>
        {showPoints ? (
          <>
            <Txt size={12} color="muted">
              Kills: <Txt size={12}>{r.kills}</Txt>
            </Txt>
            <Txt size={12} color="muted">
              Placement: <Txt size={12}>{r.placementPoints}</Txt>
            </Txt>
          </>
        ) : null}
        {r.prize > 0 ? (
          <Txt size={12} color="muted">
            Prize: <Txt size={12} color="gold">{formatINR(r.prize)}</Txt>
            {note ? ` (${note})` : ""}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

export function Leaderboard({ id }: { id: string }) {
  const live = useLiveTournament(id);
  const { results, isLive, loading, lastUpdated, tournament: t } = live;

  if (loading)
    return (
      <View accessibilityLabel="Loading leaderboard" style={{ flex: 1, gap: 14, padding: 16, backgroundColor: colors.bg }}>
        <Skeleton height={36} width="66%" />
        <SkeletonList count={8} height={56} gap={8} />
      </View>
    );
  if (!t)
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: colors.bg }}>
        <EmptyState title="Tournament not found" action={<Button href="/tournaments">Browse tournaments</Button>} />
      </View>
    );

  return (
    <Screen padded onRefresh={live.refresh}>
      <Stack.Screen options={{ title: "Leaderboard" }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <GameBadge game={t.game} />
        <TeamSizeBadge size={t.teamSize} />
        <StatusBadge status={t.status} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 }}>
        <Trophy size={28} color={colors.gold} />
        <Txt size={26} weight="semibold" display accessibilityRole="header" style={{ flex: 1 }}>
          {t.title}
        </Txt>
      </View>
      <Txt size={14} color="muted" style={{ marginTop: 4 }}>
        {t.map} · {formatIST(t.startTime)} · {t.survivalBased ? "Ranked by placement points" : "Ranked by kills"}
      </Txt>
      {t.killBased ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }}>
          <Crosshair size={16} color={colors.primary} />
          <Txt size={14} style={{ flex: 1 }}>
            <Txt size={14} weight="semibold" color="gold">
              {formatINR(t.perKillPrize)} per kill
            </Txt>
            <Txt size={14} color="muted">
              {t.survivalBased ? " for teams without a rank prize" : " for everyone"}
            </Txt>
          </Txt>
        </View>
      ) : null}
      {isLive ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 }}>
          <LiveBadge />
          <Txt size={14} color="muted">
            Updating live{lastUpdated ? ` · last update ${formatTimeIST(lastUpdated)} IST` : ""}
          </Txt>
        </View>
      ) : null}

      <View style={{ marginTop: 20, gap: 8 }}>
        {results.length ? (
          results.map((r) => <ResultRow key={r.teamName} r={r} showPoints={t.survivalBased} />)
        ) : (
          <EmptyState
            icon={<Trophy size={24} color={colors.muted} />}
            title="Results not published yet"
            description={t.status === "upcoming" ? "The match hasn't started." : "Results are usually published within an hour of the match ending."}
          />
        )}
      </View>
    </Screen>
  );
}
