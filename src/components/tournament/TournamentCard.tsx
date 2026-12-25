import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { CalendarDays, MapPin, Users } from "lucide-react-native";
import type { Tournament } from "@/lib/types";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { tournamentImage } from "@/lib/images";
import { tournamentPath } from "@/lib/paths";
import { prizeHeadline } from "@/lib/prizes";
import { alpha, colors, radius } from "@/theme";
import { Countdown } from "@/components/ui/Countdown";
import { Photo } from "@/components/ui/Photo";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { StatusBadge, useGameLabel } from "./GameBadge";

export function TournamentCard({ tournament: t, style }: { tournament: Tournament; style?: StyleProp<ViewStyle> }) {
  const full = t.filledSlots >= t.slots;
  const { name, tone, game } = useGameLabel(t.game);
  const left = Math.max(0, t.slots - t.filledSlots);
  const prize = prizeHeadline(t);

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t.title}
      onPress={() => router.push(tournamentPath(t))}
      style={({ pressed }) => [{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: pressed ? alpha(colors.muted, 0.4) : colors.border, backgroundColor: colors.surface }, style]}
    >
      <View>
        <Photo image={tournamentImage(t, game)} decorative style={{ width: "100%", aspectRatio: 5 / 2 }} />
        <LinearGradient colors={["transparent", alpha(colors.surface, 0.2), colors.surface]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: "absolute", left: 12, right: 12, top: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1, borderRadius: radius.sm, backgroundColor: alpha(colors.bg, 0.75), paddingHorizontal: 8, paddingVertical: 4 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors[tone] }} />
            <Txt size={12} weight="medium" numberOfLines={1} style={{ flexShrink: 1 }}>
              {name}
            </Txt>
            <Txt size={12} color="muted">
              ·
            </Txt>
            <Txt size={12} style={{ color: alpha(colors.fg, 0.8) }}>
              {teamSizeLabel(t.teamSize)}
            </Txt>
          </View>
          <View style={{ borderRadius: radius.sm, backgroundColor: alpha(colors.bg, 0.75) }}>
            <StatusBadge status={t.status} />
          </View>
        </View>
      </View>

      <View style={{ gap: 16, padding: 16, paddingTop: 4 }}>
        <View>
          <Txt size={18} weight="semibold" display>
            {t.title}
          </Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 12, rowGap: 4, marginTop: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <MapPin size={14} color={colors.muted} />
              <Txt size={12} color="muted">
                {t.map}
              </Txt>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <CalendarDays size={14} color={colors.muted} />
              <Txt size={12} color="muted">
                {formatIST(t.startTime)}
              </Txt>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: "row", borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
          <Stat label="Entry" value={t.entryFee === 0 ? "Free" : formatINR(t.entryFee)} valueColor={t.entryFee === 0 ? colors.success : undefined} />
          <Stat label={prize.label} value={prize.value} extra={prize.extra} divider />
          <Stat label="Slots" value={`${t.filledSlots}/${t.slots}`} divider />
        </View>

        <View style={{ gap: 8 }}>
          <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Users size={14} color={colors.muted} />
              <Txt size={12} color="muted">
                {full ? "Slots full" : `${left} slot${left === 1 ? "" : "s"} left`}
              </Txt>
            </View>
            {t.status === "upcoming" ? (
              <Txt size={12} color="muted">
                Starts in <Countdown target={t.startTime} textProps={{ size: 12 }} />
              </Txt>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function Stat({ label, value, extra, divider, valueColor }: { label: string; value: string; extra?: string; divider?: boolean; valueColor?: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 6, paddingVertical: 10, borderLeftWidth: divider ? 1 : 0, borderLeftColor: colors.border }}>
      <Txt size={11} color="muted" numberOfLines={1}>
        {label}
      </Txt>
      <Txt size={14} weight="semibold" tabular style={{ marginTop: 2, color: valueColor ?? colors.fg }} numberOfLines={1}>
        {value}
      </Txt>
      {extra ? (
        <Txt size={11} weight="medium" color="primary" tabular>
          {extra}
        </Txt>
      ) : null}
    </View>
  );
}

export function TournamentCardSkeleton() {
  return (
    <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
      <Skeleton height="auto" rounded={0} style={{ aspectRatio: 5 / 2 }} />
      <View style={{ gap: 12, padding: 16 }}>
        <Skeleton height={22} width="75%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={56} />
        <Skeleton height={6} />
      </View>
    </View>
  );
}

export function TournamentListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View accessibilityLabel="Loading tournaments" style={{ gap: 16 }}>
      {Array.from({ length: count }, (_, i) => (
        <TournamentCardSkeleton key={i} />
      ))}
    </View>
  );
}
