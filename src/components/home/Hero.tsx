import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, CalendarDays, Gamepad2, Ticket, Trophy, Users, type LucideIcon } from "lucide-react-native";
import { tournamentsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { IMAGES, tournamentImage } from "@/lib/images";
import { GAMES, tournamentPath } from "@/lib/paths";
import { prizeHeadline } from "@/lib/prizes";
import type { Tournament } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { alpha, colors, radius } from "@/theme";
import { PulseDot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Countdown } from "@/components/ui/Countdown";
import { Photo } from "@/components/ui/Photo";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { useGameLabel } from "@/components/tournament/GameBadge";

const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

function Chip({ children, color = colors.fg }: { children: React.ReactNode; color?: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: radius.full, backgroundColor: alpha(colors.bg, 0.7), borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", paddingHorizontal: 10, paddingVertical: 4 }}>
      {typeof children === "string" ? (
        <Txt size={12} weight="medium" style={{ color }}>
          {children}
        </Txt>
      ) : (
        children
      )}
    </View>
  );
}

function NextUpCard({ t }: { t: Tournament }) {
  const { name, game } = useGameLabel(t.game);
  const left = Math.max(0, t.slots - t.filledSlots);
  const prize = prizeHeadline(t);

  return (
    <View style={{ overflow: "hidden", borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.surface, 0.95), shadowColor: "#000", shadowOpacity: 0.6, shadowRadius: 24, elevation: 10 }}>
      <View style={{ height: 120 }}>
        <Photo image={tournamentImage(t, game)} decorative opacity={0.8} style={fill} />
        <LinearGradient colors={["transparent", alpha(colors.surface, 0.4), colors.surface]} style={fill} />
        <View style={{ position: "absolute", left: 0, right: 0, top: 0, flexDirection: "row", justifyContent: "space-between", padding: 14 }}>
          <Chip>Next tournament</Chip>
          <Chip>
            <PulseDot color={colors.success} />
            <Txt size={12} weight="medium" color="success">
              Registrations open
            </Txt>
          </Chip>
        </View>
        <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", flexWrap: "wrap", gap: 6, paddingHorizontal: 18, paddingBottom: 10 }}>
          {[name, teamSizeLabel(t.teamSize), t.map].filter(Boolean).map((x) => (
            <View key={x} style={{ borderRadius: radius.sm, backgroundColor: alpha(colors.bg, 0.7), paddingHorizontal: 8, paddingVertical: 2 }}>
              <Txt size={12} weight="medium" style={{ color: alpha(colors.fg, 0.9) }}>
                {x}
              </Txt>
            </View>
          ))}
        </View>
      </View>

      <View style={{ padding: 16, paddingTop: 6 }}>
        <Pressable accessibilityRole="link" onPress={() => router.push(tournamentPath(t))}>
          <Txt size={18} weight="semibold" display numberOfLines={2}>
            {t.title}
          </Txt>
        </Pressable>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
          <CalendarDays size={14} color={colors.muted} />
          <Txt size={12} color="muted">
            {formatIST(t.startTime)}
          </Txt>
        </View>

        <Txt size={11} weight="medium" color="muted" style={{ marginTop: 16, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>
          Starts in
        </Txt>
        <Countdown target={t.startTime} variant="blocks" />

        <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
          <View style={{ flex: 1, borderRadius: radius.md, backgroundColor: alpha(colors.primary, 0.1), borderWidth: 1, borderColor: alpha(colors.primary, 0.2), paddingHorizontal: 10, paddingVertical: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Trophy size={14} color={alpha(colors.primary, 0.9)} />
              <Txt size={12} style={{ color: alpha(colors.primary, 0.9) }} numberOfLines={1}>
                {prize.label === "Prize pool" ? "Prize" : prize.label}
              </Txt>
            </View>
            <Txt size={15} weight="semibold" tabular style={{ marginTop: 2 }}>
              {prize.value}
            </Txt>
            {prize.extra ? (
              <Txt size={11} weight="medium" color="primary" tabular>
                {prize.extra}
              </Txt>
            ) : null}
          </View>
          <View style={{ flex: 1, borderRadius: radius.md, backgroundColor: colors.surface2, paddingHorizontal: 10, paddingVertical: 8 }}>
            <Txt size={12} color="muted">
              Entry
            </Txt>
            <Txt size={15} weight="semibold" tabular style={{ marginTop: 2 }}>
              {t.entryFee ? formatINR(t.entryFee) : "Free"}
            </Txt>
          </View>
          <View style={{ flex: 1, borderRadius: radius.md, backgroundColor: colors.surface2, paddingHorizontal: 10, paddingVertical: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Users size={14} color={colors.muted} />
              <Txt size={12} color="muted">
                Slots
              </Txt>
            </View>
            <Txt size={15} weight="semibold" tabular style={{ marginTop: 2 }}>
              {t.slots}
            </Txt>
          </View>
        </View>

        <View style={{ marginTop: 12 }}>
          <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
            <Txt size={12} color="muted">
              {t.filledSlots}/{t.slots} filled
            </Txt>
            <Txt size={12} weight={left > 0 && left <= 5 ? "medium" : "regular"} color={left > 0 && left <= 5 ? "warning" : "muted"}>
              {left > 0 ? `${left} slots left` : "Full"}
            </Txt>
          </View>
        </View>

        <Button href={tournamentPath(t)} fullWidth style={{ marginTop: 16 }} iconRight={<ArrowRight size={16} color={colors.primaryFg} />}>
          View tournament
        </Button>
      </View>
    </View>
  );
}

/** Built from the live game list, so it never claims a game we don't run. */
function GamesPill() {
  const { activeGames } = useGames();
  if (!activeGames.length) return <View style={{ height: 28 }} />;
  const names = activeGames.slice(0, 3).map((g) => g.shortName);
  const more = activeGames.length - names.length;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(GAMES)}
      style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.surface, 0.8), paddingVertical: 4, paddingLeft: 4, paddingRight: 12 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: radius.full, backgroundColor: alpha(colors.primary, 0.15), paddingHorizontal: 8, paddingVertical: 2 }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
        <Txt size={12} weight="medium" color="primary">
          Open
        </Txt>
      </View>
      <Txt size={12} color="muted">
        {names.join(", ")}
        {more > 0 ? ` +${more} more` : ""}
      </Txt>
      <ArrowRight size={12} color={colors.muted} />
    </Pressable>
  );
}

/** Small facts pulled from real data (no marketing claims). */
function QuickFacts({ upcoming }: { upcoming: Tournament[] }) {
  const { activeGames } = useGames();
  if (!upcoming.length) return null;
  const minEntry = Math.min(...upcoming.map((t) => t.entryFee));
  const facts = [
    { icon: CalendarDays, value: String(upcoming.length), label: "Upcoming" },
    activeGames.length > 0 && { icon: Gamepad2, value: String(activeGames.length), label: activeGames.length === 1 ? "Game" : "Games" },
    { icon: Ticket, value: minEntry > 0 ? formatINR(minEntry) : "Free", label: minEntry > 0 ? "Entry from" : "Entry" },
  ].filter((f): f is { icon: LucideIcon; value: string; label: string } => Boolean(f));

  return (
    <View accessibilityLabel="Tournament overview" style={{ flexDirection: "row", marginTop: 28, overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.surface, 0.7) }}>
      {facts.map(({ icon: Icon, value, label }, i) => (
        <View key={label} style={{ flex: 1, gap: 6, padding: 12, borderLeftWidth: i ? 1 : 0, borderLeftColor: colors.border }}>
          <View style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: alpha(colors.primary, 0.1) }}>
            <Icon size={16} color={colors.primary} />
          </View>
          <View>
            <Txt size={18} weight="semibold" display tabular numberOfLines={1}>
              {value}
            </Txt>
            <Txt size={12} color="muted" numberOfLines={1}>
              {label}
            </Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

export function Hero({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth();
  const { data, initialLoading } = useApi(() => tournamentsApi.list(UPCOMING_FILTERS), `hero-next:${refreshKey}`, { cacheKey: cacheKeys.tournaments(UPCOMING_FILTERS) });
  const upcoming = data ?? [];
  const next = upcoming[0];

  return (
    <View style={{ overflow: "hidden", borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Photo image={IMAGES.heroHome} decorative opacity={0.7} style={fill} />
      <LinearGradient start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} colors={[colors.bg, alpha(colors.bg, 0.85), alpha(colors.bg, 0.4)]} style={fill} />
      <LinearGradient colors={[alpha(colors.bg, 0.6), "transparent", colors.bg]} style={fill} />
      <View style={{ paddingHorizontal: 16, paddingVertical: 28, gap: 28 }}>
        <View>
          <GamesPill />
          <Txt size={29} weight="bold" display lineHeight={34} style={{ marginTop: 18 }} accessibilityRole="header">
            Daily custom-room <Txt size={29} weight="bold" display lineHeight={34} color="primary">tournaments</Txt> for mobile and PC players.
          </Txt>
          <Txt size={15} lineHeight={23} style={{ marginTop: 14, color: alpha(colors.fg, 0.75) }}>
            Register your team, get the room ID shortly before the match, and check the points table once it ends. Entry fee, prize split and rules are listed on every tournament page.
          </Txt>
          <View style={{ gap: 10, marginTop: 22 }}>
            <Button href="/tournaments" iconRight={<ArrowRight size={16} color={colors.primaryFg} />}>
              Browse tournaments
            </Button>
            {!user ? (
              <Button href="/register" variant="outline" style={{ backgroundColor: alpha(colors.bg, 0.4) }}>
                Create free account
              </Button>
            ) : null}
          </View>
          {initialLoading ? <Skeleton height={64} rounded={radius.lg} style={{ marginTop: 28 }} /> : <QuickFacts upcoming={upcoming} />}
        </View>
        {initialLoading ? <Skeleton height={440} rounded={radius.xxl} /> : next ? <NextUpCard t={next} /> : null}
      </View>
    </View>
  );
}
