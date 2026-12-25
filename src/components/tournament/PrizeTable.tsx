import { View } from "react-native";
import { Crosshair } from "lucide-react-native";
import type { Tournament } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { rankLabel } from "@/lib/prizes";
import { alpha, colors, radius } from "@/theme";
import { EmptyState } from "@/components/ui/EmptyState";
import { Txt } from "@/components/ui/Txt";

/** Survival prizes by rank, the per-kill prize, or both. */
export function PrizeTable({ tournament: t }: { tournament: Tournament }) {
  return (
    <View style={{ gap: 16 }}>
      {t.survivalBased ? <SurvivalPrizes rows={t.prizeBreakup} /> : null}
      {t.killBased ? (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: alpha(colors.primary, 0.25), backgroundColor: alpha(colors.primary, 0.1), padding: 16 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Crosshair size={16} color={colors.primary} />
              <Txt weight="semibold">Kill prize</Txt>
            </View>
            <Txt size={12} color="muted" style={{ marginTop: 4 }}>
              {t.survivalBased ? "For every team that doesn't win a rank prize above. Paid on top of the prize pool." : `Every ${t.teamSize === 1 ? "player" : "team"} wins money for each kill.`}
            </Txt>
          </View>
          <Txt size={18} weight="semibold" display color="gold">
            {formatINR(t.perKillPrize)}{" "}
            <Txt size={12} color="muted">
              per kill
            </Txt>
          </Txt>
        </View>
      ) : null}
      <Txt size={12} color="muted">
        {t.survivalBased ? "Ranking is based on placement/match points." : "Ranking is based on kills."} Prizes are subject to fair-play review and applicable TDS.
      </Txt>
    </View>
  );
}

function SurvivalPrizes({ rows }: { rows: Tournament["prizeBreakup"] }) {
  if (!rows.length) return <EmptyState title="Prize breakup not announced yet" />;
  return (
    <View accessibilityLabel="Prize breakup" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, overflow: "hidden" }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", backgroundColor: colors.surface2, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Txt size={12} weight="medium" color="muted">
          Rank
        </Txt>
        <Txt size={12} weight="medium" color="muted">
          Prize
        </Txt>
      </View>
      {rows.map((r) => (
        <View key={r.rank} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 16, paddingVertical: 12 }}>
          <Txt weight="semibold">{rankLabel(r.rank)}</Txt>
          <Txt size={18} weight="semibold" display color="gold" tabular>
            {formatINR(r.amount)}
          </Txt>
        </View>
      ))}
    </View>
  );
}
