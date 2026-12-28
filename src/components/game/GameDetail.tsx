import { useRef, useState, type ReactNode } from "react";
import { RefreshControl, ScrollView, View, type ScrollViewInstance } from "react-native";
import { router, Stack } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { BookOpen, Clock, Fingerprint, Gamepad2, MapPin, Monitor, Swords, Users } from "lucide-react-native";
import { gamesApi, tournamentsApi } from "@/lib/api";
import { PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { gameImage } from "@/lib/images";
import type { Game } from "@/lib/types";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, gameLiveFilters, gameUpcomingFilters } from "@/lib/api/cacheKeys";
import { alpha, colors, radius } from "@/theme";
import { TextLink } from "@/components/layout/Section";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { readingMinutes, RichText } from "@/components/ui/RichText";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { TournamentCard, TournamentListSkeleton } from "@/components/tournament/TournamentCard";
import { GAMES } from "@/lib/paths";

const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <View style={{ width: "48%", flexGrow: 1, gap: 8, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 12 }}>
      <View style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: alpha(colors.primary, 0.1) }}>{icon}</View>
      <View>
        <Txt size={12} weight="medium" color="muted">
          {label}
        </Txt>
        <View style={{ marginTop: 2 }}>{children}</View>
      </View>
    </View>
  );
}

function UpcomingForGame({ game, refreshKey }: { game: Game; refreshKey: number }) {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(gameUpcomingFilters(game.id)), `game-upcoming:${game.id}:${refreshKey}`, { cacheKey: cacheKeys.tournaments(gameUpcomingFilters(game.id)) });
  const live = useApi(() => tournamentsApi.list(gameLiveFilters(game.id)), `game-live:${game.id}:${refreshKey}`, { cacheKey: cacheKeys.tournaments(gameLiveFilters(game.id)) });
  const items = [...(live.data ?? []), ...(data ?? [])].slice(0, 6);
  return (
    <View style={{ marginTop: 36 }}>
      <View style={{ marginBottom: 16, gap: 6 }}>
        <Txt size={22} weight="semibold" display accessibilityRole="header">
          {game.shortName} tournaments
        </Txt>
        <TextLink href={{ pathname: "/tournaments", params: { game: game.id } }} label={`See all ${game.shortName} tournaments`} color="primary" arrow={false} />
      </View>
      {initialLoading || live.initialLoading ? (
        <TournamentListSkeleton count={2} />
      ) : items.length ? (
        <View style={{ gap: 16 }}>
          {items.map((t) => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </View>
      ) : (
        <EmptyState icon={<Swords size={24} color={colors.muted} />} title="No open tournaments right now" description={`New ${game.shortName} tournaments are added regularly. Check back soon.`} />
      )}
    </View>
  );
}

export function GameDetail({ id }: { id: string }) {
  const [rk, setRk] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const [heroH, setHeroH] = useState(0);
  const [aboutY, setAboutY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const api = useApi(() => gamesApi.getById(id), `game:${id}`, { cacheKey: cacheKeys.game(id) });
  const { error, refetch, data: game } = api;

  if (api.initialLoading)
    return (
      <View accessibilityLabel="Loading game" style={{ flex: 1, gap: 14, padding: 16, backgroundColor: colors.bg }}>
        <Skeleton height="auto" rounded={radius.xxl} style={{ aspectRatio: 16 / 10 }} />
        <Skeleton height={24} width={64} />
        <Skeleton height={36} width="75%" />
        <Skeleton height={48} />
        <Skeleton height={160} />
      </View>
    );
  if (error && game === undefined)
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: colors.bg }}>
        <EmptyState icon={<Gamepad2 size={24} color={colors.muted} />} title="Couldn't load this game" description="Please check your connection and try again." action={<Button onPress={refetch}>Try again</Button>} />
      </View>
    );
  if (!game || !game.active)
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 48, backgroundColor: colors.bg }}>
        <EmptyState icon={<Gamepad2 size={24} color={colors.muted} />} title="Game not found" description="It may have been removed." action={<Button href={GAMES}>Browse games</Button>} />
      </View>
    );

  const image = gameImage(game);
  const html = game.description ?? "";
  const modes = game.teamSizes.map(teamSizeLabel).join(", ");
  const findHref = { pathname: "/tournaments", params: { game: game.id } } as const;

  return (
    <ScrollView
      ref={scroll}
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.surface2}
          onRefresh={() => {
            setRefreshing(true);
            refetch();
            setRk((k) => k + 1);
            setTimeout(() => setRefreshing(false), 600);
          }}
        />
      }
    >
      <Stack.Screen options={{ title: game.shortName }} />
      {/* hero: blurred cover behind, the image in full on top */}
      <View onLayout={(e) => setHeroH(e.nativeEvent.layout.height)} style={{ overflow: "hidden", borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Photo image={image} decorative opacity={0.3} style={fill} />
        <LinearGradient colors={[alpha(colors.bg, 0.4), alpha(colors.bg, 0.8), colors.bg]} style={fill} />
        <View style={{ padding: 16, paddingBottom: 28, gap: 20 }}>
          <Photo image={image} style={{ width: "100%", aspectRatio: 16 / 10, borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border }} />
          <View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <Badge tone={game.tone}>{game.shortName}</Badge>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.surface, 0.7), paddingHorizontal: 8, paddingVertical: 2 }}>
                <Monitor size={14} color={colors.muted} />
                <Txt size={12} weight="medium" color="muted">
                  {PLATFORM_LABEL[game.platform]}
                </Txt>
              </View>
            </View>
            <Txt size={30} weight="bold" display accessibilityRole="header" style={{ marginTop: 12 }}>
              {game.name}
            </Txt>
            <Txt size={16} color="muted" lineHeight={24} style={{ marginTop: 10 }}>
              Join {game.shortName} tournaments on GamesX: {modes.toLowerCase()} matches, custom rooms and real prizes.
            </Txt>
            <View style={{ gap: 10, marginTop: 20 }}>
              <Button href={findHref} size="lg" icon={<Swords size={16} color={colors.primaryFg} />}>
                Find a tournament
              </Button>
              {html ? (
                <Button variant="outline" size="lg" icon={<BookOpen size={16} color={colors.fg} />} onPress={() => scroll.current?.scrollTo({ y: heroH + aboutY - 8, animated: true })}>
                  Read the guide
                </Button>
              ) : null}
            </View>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingTop: 20 }}>
          <Fact icon={<Monitor size={16} color={colors.primary} />} label="Platform">
            <Txt weight="semibold">{PLATFORM_LABEL[game.platform]}</Txt>
          </Fact>
          <Fact icon={<Users size={16} color={colors.primary} />} label="Team sizes">
            <Txt weight="semibold">{modes}</Txt>
          </Fact>
          <Fact icon={<Fingerprint size={16} color={colors.primary} />} label="Player ID you'll need">
            <Txt weight="semibold">{game.uidLabel}</Txt>
            {game.uidPlaceholder ? (
              <Txt size={12} color="muted">
                e.g. {game.uidPlaceholder}
              </Txt>
            ) : null}
          </Fact>
          <Fact icon={<MapPin size={16} color={colors.primary} />} label="Maps & modes">
            <Txt weight="semibold">{game.maps.length} available</Txt>
          </Fact>
        </View>

        <View onLayout={(e) => setAboutY(e.nativeEvent.layout.y)} style={{ marginTop: 20, borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, borderBottomWidth: 1, borderBottomColor: colors.border, padding: 16 }}>
            <Txt size={20} weight="semibold" display accessibilityRole="header">
              About {game.name}
            </Txt>
            {html ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Clock size={14} color={colors.muted} />
                <Txt size={12} color="muted">
                  {readingMinutes(html)} min read
                </Txt>
              </View>
            ) : null}
          </View>
          <View style={{ padding: 16 }}>
            {html ? (
              <RichText html={html} />
            ) : (
              <Txt size={14} color="muted">
                No description yet.
              </Txt>
            )}
          </View>
        </View>

        <Card style={{ marginTop: 16 }}>
          <CardHeader title="Maps & modes" />
          <CardBody>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {game.maps.map((m) => (
                <View key={m} style={{ flexDirection: "row", alignItems: "center", gap: 4, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <MapPin size={14} color={colors.primary} />
                  <Txt size={14}>{m}</Txt>
                </View>
              ))}
            </View>
          </CardBody>
        </Card>

        <Card style={{ marginTop: 16 }}>
          <CardBody style={{ gap: 12, padding: 18 }}>
            <Txt size={18} weight="semibold" display>
              Ready to drop in?
            </Txt>
            <Txt size={14} color="muted">
              Keep your {game.uidLabel} handy. You&apos;ll need it to register for any {game.shortName} tournament.
            </Txt>
            <Button onPress={() => router.push(findHref)} fullWidth icon={<Swords size={16} color={colors.primaryFg} />}>
              Browse tournaments
            </Button>
          </CardBody>
        </Card>

        <UpcomingForGame game={game} refreshKey={rk} />
      </View>
    </ScrollView>
  );
}
