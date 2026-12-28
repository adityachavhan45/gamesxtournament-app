import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Gamepad2 } from "lucide-react-native";
import { gamesApi } from "@/lib/api";
import { PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { gameImage } from "@/lib/images";
import { gamePath } from "@/lib/paths";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { alpha, colors, radius } from "@/theme";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";

export function GamesIndex({ refreshKey }: { refreshKey: number }) {
  const { activeGames, loading, error, retry } = useGames();
  const counts = useApi(() => gamesApi.tournamentCounts(), `game-counts:${refreshKey}`, { cacheKey: cacheKeys.gameCounts() });

  if (loading) return <SkeletonList count={3} height={260} gap={16} />;
  if (error)
    return <EmptyState icon={<Gamepad2 size={24} color={colors.muted} />} title="Couldn't load games" description="Please check your connection and try again." action={<Button onPress={retry}>Try again</Button>} />;
  if (!activeGames.length) return <EmptyState icon={<Gamepad2 size={24} color={colors.muted} />} title="No games yet" description="Games will appear here as soon as they're added." />;

  return (
    <View style={{ gap: 16 }}>
      {activeGames.map((g) => {
        const open = counts.data?.[g.id] ?? 0;
        return (
          <Pressable
            key={g.id}
            accessibilityRole="link"
            accessibilityLabel={g.name}
            onPress={() => router.push(gamePath(g))}
            style={({ pressed }) => ({ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: pressed ? alpha(colors.muted, 0.4) : colors.border, backgroundColor: colors.surface })}
          >
            <View style={{ aspectRatio: 5 / 2 }}>
              <Photo image={gameImage(g)} decorative style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
              <LinearGradient colors={["transparent", alpha(colors.surface, 0.1), colors.surface]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
            </View>
            <View style={{ gap: 12, padding: 16 }}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Txt size={18} weight="semibold" display>
                    {g.name}
                  </Txt>
                  <Txt size={14} color="muted" style={{ marginTop: 4 }}>
                    {PLATFORM_LABEL[g.platform]}
                  </Txt>
                </View>
                <Badge tone={g.tone}>{g.shortName}</Badge>
              </View>
              <Txt size={12} color="muted">
                {g.teamSizes.map(teamSizeLabel).join(" · ")}
              </Txt>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
                <Txt size={14} weight={open ? "medium" : "regular"} color={open ? "success" : "muted"}>
                  {counts.data ? (open ? `${open} open tournament${open === 1 ? "" : "s"}` : "No open tournaments") : "…"}
                </Txt>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Txt size={14} weight="medium" color="primary">
                    View game
                  </Txt>
                  <ArrowRight size={16} color={colors.primary} />
                </View>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
