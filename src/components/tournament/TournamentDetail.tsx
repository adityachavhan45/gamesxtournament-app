import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { router, Stack } from "expo-router";
import { CalendarClock, Coins, Crosshair, ListOrdered, MapPin, Monitor, ScrollText, Trophy, Users } from "lucide-react-native";
import { tournamentsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, formatIST, PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { tournamentImage } from "@/lib/images";
import { leaderboardPath, tournamentPath } from "@/lib/paths";
import { prizeHeadline, prizeTypeLabel } from "@/lib/prizes";
import type { Tournament } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { useLiveTournament } from "@/hooks/useLiveTournament";
import { alpha, colors, radius } from "@/theme";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Countdown } from "@/components/ui/Countdown";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";
import { GameBadge, StatusBadge, TeamSizeBadge, useGameLabel } from "./GameBadge";
import { JoinSheet } from "./JoinSheet";
import { PrizeTable } from "./PrizeTable";
import { RegisteredTeams } from "./RegisteredTeams";
import { RoomDetailsCard } from "./RoomDetailsCard";

export function TournamentDetailSkeleton() {
  return (
    <View accessibilityLabel="Loading tournament" style={{ flex: 1, gap: 14, padding: 16, backgroundColor: colors.bg }}>
      <Skeleton height={200} rounded={radius.xxl} />
      <Skeleton height={80} />
      <Skeleton height={220} />
    </View>
  );
}

function JoinAction({ tournament: t, registered, removed, onOpen }: { tournament: Tournament; registered: boolean; removed: boolean; onOpen: () => void }) {
  const { ready, user } = useAuth();
  if (registered)
    return (
      <View style={{ borderRadius: radius.md, backgroundColor: alpha(colors.success, 0.15), paddingHorizontal: 16, paddingVertical: 11 }}>
        <Txt size={14} weight="semibold" color="success" center>
          ✓ You&apos;re registered
        </Txt>
      </View>
    );
  if (t.status !== "upcoming")
    return (
      <Button disabled fullWidth>
        Registrations closed
      </Button>
    );
  if (t.filledSlots >= t.slots)
    return (
      <Button disabled fullWidth>
        Slots full
      </Button>
    );
  if (ready && !user)
    return (
      <Button onPress={() => router.push({ pathname: "/login", params: { next: tournamentPath(t) as string } })} fullWidth size="lg">
        Login to join
      </Button>
    );
  return (
    <View style={{ gap: 8 }}>
      {removed ? (
        <Txt size={12} color="muted" center>
          The organiser removed your earlier entry. You can join again.
        </Txt>
      ) : null}
      <Button onPress={onOpen} fullWidth size="lg" disabled={!ready}>
        {`Join · ${t.entryFee === 0 ? "FREE" : formatINR(t.entryFee)}`}
      </Button>
    </View>
  );
}

function DetailView({ tournament: t, registered, removed, onJoined, onRefresh }: { tournament: Tournament; registered: boolean; removed: boolean; onJoined: () => void; onRefresh: () => void }) {
  const [joinOpen, setJoinOpen] = useState(false);
  const [teamsKey, setTeamsKey] = useState(0);
  const { fullName, game } = useGameLabel(t.game);
  const left = Math.max(0, t.slots - t.filledSlots);
  const image = tournamentImage(t, game);
  const prize = prizeHeadline(t);

  const stats = [
    { icon: Trophy, label: prize.label, value: prize.value, extra: prize.extra, highlight: true },
    { icon: Coins, label: "Entry fee", value: t.entryFee === 0 ? "Free" : formatINR(t.entryFee) },
    { icon: Users, label: "Slots left", value: t.status === "upcoming" ? (left > 0 ? `${left} / ${t.slots}` : "Full") : `${t.filledSlots} / ${t.slots}` },
  ];
  const info = [
    { icon: Crosshair, label: "Game", value: fullName },
    { icon: Users, label: "Format", value: teamSizeLabel(t.teamSize) },
    { icon: Monitor, label: "Platform", value: game ? PLATFORM_LABEL[game.platform] : "-" },
    { icon: MapPin, label: "Map / Mode", value: t.map || "-" },
    { icon: CalendarClock, label: "Starts", value: formatIST(t.startTime) },
    { icon: Trophy, label: "Prize type", value: prizeTypeLabel(t) },
  ];

  return (
    <Screen
      padded
      onRefresh={() => {
        onRefresh();
        setTeamsKey((k) => k + 1);
      }}
    >
      {/* header */}
      <View style={{ overflow: "hidden", borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
        <Photo image={image} decorative opacity={0.2} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(colors.surface, 0.85) }} />
        <View style={{ padding: 16, gap: 18 }}>
          <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" }}>
            <Photo image={image} style={{ width: "100%", aspectRatio: 16 / 9 }} />
          </View>
          <View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <GameBadge game={t.game} />
              <TeamSizeBadge size={t.teamSize} />
              <StatusBadge status={t.status} />
            </View>
            <Txt size={24} weight="semibold" display accessibilityRole="header" style={{ marginTop: 12 }}>
              {t.title}
            </Txt>
            <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4, marginTop: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <CalendarClock size={16} color={colors.muted} />
                <Txt size={14} color="muted">
                  {formatIST(t.startTime)}
                </Txt>
              </View>
              {t.map ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <MapPin size={16} color={colors.muted} />
                  <Txt size={14} color="muted">
                    {t.map}
                  </Txt>
                </View>
              ) : null}
            </View>
            {t.status === "upcoming" ? (
              <View style={{ marginTop: 18 }}>
                <Txt size={12} weight="medium" color="muted" style={{ marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
                  Starts in
                </Txt>
                <Countdown target={t.startTime} variant="blocks" />
              </View>
            ) : null}
            <View style={{ flexDirection: "row", gap: 8, marginTop: 18 }}>
              {stats.map(({ icon: Icon, label, value, extra, highlight }) => (
                <View
                  key={label}
                  style={{ flex: 1, borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1, borderColor: highlight ? alpha(colors.primary, 0.25) : colors.border, backgroundColor: highlight ? alpha(colors.primary, 0.1) : alpha(colors.bg, 0.5) }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Icon size={13} color={highlight ? colors.primary : colors.muted} />
                    <Txt size={11} color={highlight ? "primary" : "muted"} numberOfLines={1} style={{ flexShrink: 1 }}>
                      {label}
                    </Txt>
                  </View>
                  <Txt size={14} weight="semibold" tabular style={{ marginTop: 2 }}>
                    {value}
                  </Txt>
                  {extra ? (
                    <Txt size={11} weight="medium" color="primary" tabular>
                      {extra}
                    </Txt>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* registration (the website's sidebar comes first on phones) */}
      <View style={{ marginTop: 16, gap: 16 }}>
        <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            <View>
              <Txt size={12} color="muted">
                Entry fee
              </Txt>
              <Txt size={24} weight="semibold" display tabular>
                {t.entryFee === 0 ? "Free" : formatINR(t.entryFee)}
              </Txt>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Txt size={12} color="muted">
                {prize.label}
              </Txt>
              <Txt size={18} weight="semibold" display tabular color="primary">
                {prize.value}
              </Txt>
              {prize.extra ? (
                <Txt size={12} weight="medium" color="primary" tabular>
                  {prize.extra}
                </Txt>
              ) : null}
            </View>
          </View>
          <View style={{ marginTop: 16 }}>
            <Progress value={t.filledSlots} max={t.slots} label={`${t.filledSlots} of ${t.slots} slots filled`} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
              <Txt size={12} color="muted" tabular>
                {t.filledSlots}/{t.slots} filled
              </Txt>
              {t.status === "upcoming" ? (
                <Txt size={12} tabular weight={left > 0 && left <= 5 ? "medium" : "regular"} color={left > 0 && left <= 5 ? "warning" : "muted"}>
                  {left > 0 ? `${left} slots left` : "Full"}
                </Txt>
              ) : null}
            </View>
          </View>
          <View style={{ marginTop: 16 }}>
            <JoinAction tournament={t} registered={registered} removed={removed} onOpen={() => setJoinOpen(true)} />
          </View>
        </View>
        <RoomDetailsCard tournament={t} registered={registered} />
      </View>

      {/* match details */}
      <View style={{ marginTop: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
        <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: 16, paddingVertical: 12 }}>
          <Txt weight="semibold" display accessibilityRole="header">
            Match details
          </Txt>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {info.map(({ icon: Icon, label, value }, i) => (
            <View key={label} style={{ width: "50%", padding: 16, borderBottomWidth: i < info.length - 2 ? 1 : 0, borderBottomColor: colors.border, borderLeftWidth: i % 2 ? 1 : 0, borderLeftColor: colors.border }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon size={14} color={colors.muted} />
                <Txt size={12} color="muted">
                  {label}
                </Txt>
              </View>
              <Txt size={14} weight="semibold" style={{ marginTop: 4 }}>
                {value}
              </Txt>
            </View>
          ))}
        </View>
      </View>

      <Card style={{ marginTop: 16 }}>
        <CardHeader title="Prizes" icon={<Trophy size={20} color={colors.gold} />} />
        <CardBody>
          <PrizeTable tournament={t} />
        </CardBody>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <CardHeader title="Rules" icon={<ScrollText size={20} color={colors.primary} />} />
        <CardBody>
          {t.rules.length ? (
            <View style={{ gap: 8 }}>
              {t.rules.map((r, i) => (
                <View key={`${i}-${r}`} style={{ flexDirection: "row", gap: 8 }}>
                  <Txt size={14} color="muted" tabular style={{ width: 22 }}>
                    {i + 1}.
                  </Txt>
                  <Txt size={14} style={{ flex: 1, color: alpha(colors.fg, 0.9) }}>
                    {r}
                  </Txt>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState title="Rules will be published soon" />
          )}
          <Txt size={12} color="muted" style={{ marginTop: 16 }}>
            Also governed by our{" "}
            <Txt size={12} color="primary" style={{ textDecorationLine: "underline" }} onPress={() => router.push("/fair-play")}>
              Fair Play policy
            </Txt>
            .
          </Txt>
        </CardBody>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <CardHeader
          title="Registered teams"
          icon={<Users size={20} color={colors.accent} />}
          action={
            t.status === "live" || t.status === "completed" ? (
              <Pressable accessibilityRole="link" onPress={() => router.push(leaderboardPath(t))} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <ListOrdered size={16} color={colors.primary} />
                <Txt size={14} weight="semibold" color="primary">
                  Leaderboard
                </Txt>
              </Pressable>
            ) : undefined
          }
        />
        <CardBody>
          <RegisteredTeams tournamentId={t.id} refreshKey={teamsKey + t.filledSlots} />
        </CardBody>
      </Card>

      <JoinSheet
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        tournament={t}
        onJoined={() => {
          setTeamsKey((k) => k + 1);
          onJoined();
        }}
      />
    </Screen>
  );
}

/** Tournament page: live polling (5 s) + my registration, re-checked every 20 s while waiting for the room details. */
export function TournamentDetail({ id }: { id: string }) {
  const { user } = useAuth();
  const toast = useToast();
  const live = useLiveTournament(id);
  // The route holds the slug; registrations are keyed by the tournament's id.
  const tid = live.tournament?.id ?? "";
  const reg = useApi(() => (tid && user ? tournamentsApi.myRegistration(tid) : Promise.resolve(null)), `${tid}:${user?.id ?? "anon"}`);

  const registered = reg.data?.registration.paymentStatus === "paid";
  const hasRoom = !!reg.data?.room;
  const ended = live.tournament?.status === "completed" || live.tournament?.status === "cancelled";
  const { refetch } = reg;

  useEffect(() => {
    if (!registered || hasRoom || ended) return;
    const timer = setInterval(refetch, 20_000);
    return () => clearInterval(timer);
  }, [registered, hasRoom, ended, refetch]);

  const hadRoom = useRef<boolean | null>(null);
  useEffect(() => {
    if (reg.data === undefined) return;
    if (hadRoom.current === false && hasRoom) toast.success("Room details released!", "Room ID and password are now available. Join the lobby.");
    hadRoom.current = hasRoom;
  }, [reg.data, hasRoom, toast]);

  if (live.loading) return <TournamentDetailSkeleton />;
  if (!live.tournament) {
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: colors.bg }}>
        <EmptyState title="Tournament not found" description="It may have been removed." action={<Button href="/tournaments">Browse tournaments</Button>} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: live.tournament.title }} />
      <DetailView
        tournament={reg.data?.room ? { ...live.tournament, ...reg.data.room } : live.tournament}
        registered={registered}
        removed={!!reg.data?.registration.removedAt}
        onRefresh={() => {
          live.refresh();
          reg.refetch();
        }}
        onJoined={() => {
          live.refresh();
          reg.refetch();
        }}
      />
    </>
  );
}
