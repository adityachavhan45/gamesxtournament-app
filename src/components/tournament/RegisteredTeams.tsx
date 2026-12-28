import { View } from "react-native";
import { Users } from "lucide-react-native";
import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { colors, radius } from "@/theme";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";

export function RegisteredTeams({ tournamentId, refreshKey }: { tournamentId: string; refreshKey: number }) {
  const { data, initialLoading } = useApi(() => tournamentsApi.getRegisteredTeams(tournamentId), `${tournamentId}:${refreshKey}`, { cacheKey: cacheKeys.teams(tournamentId) });
  if (initialLoading) return <SkeletonList count={4} height={44} gap={8} />;
  if (!data?.length) return <EmptyState icon={<Users size={24} color={colors.muted} />} title="No teams yet" description="Be the first to register." />;
  return (
    <View style={{ gap: 8 }}>
      {data.map((team, i) => (
        <View key={team.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 10 }}>
          <Txt size={12} color="muted" tabular style={{ width: 24, textAlign: "right" }}>
            {i + 1}.
          </Txt>
          <Txt weight="medium" numberOfLines={1} style={{ flex: 1 }}>
            {team.teamName}
          </Txt>
          <Txt size={12} color="muted" numberOfLines={1} style={{ maxWidth: "45%" }}>
            {team.players.map((p) => p.ign).join(", ")}
          </Txt>
        </View>
      ))}
    </View>
  );
}
