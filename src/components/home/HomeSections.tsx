import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { router, type Href } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, ArrowUpRight, CalendarClock, FileCheck2, Gamepad2, Headset, Lock, Newspaper, Radio, Scale, ShieldCheck, Wallet } from "lucide-react-native";
import { gamesApi, postsApi, tournamentsApi } from "@/lib/api";
import { formatNumber, PLATFORM_LABEL } from "@/lib/format";
import { gameImage, IMAGES } from "@/lib/images";
import { gamePath, GAMES } from "@/lib/paths";
import { useApi } from "@/hooks/useApi";
import { cacheKeys, LIVE_FILTERS, UPCOMING_FILTERS } from "@/lib/api/cacheKeys";
import { useGames } from "@/hooks/useGames";
import { alpha, colors, radius } from "@/theme";
import { Accordion } from "@/components/ui/Accordion";
import { EmptyState } from "@/components/ui/EmptyState";
import { Photo } from "@/components/ui/Photo";
import { Skeleton } from "@/components/ui/Skeleton";
import { Txt } from "@/components/ui/Txt";
import { PostCard, PostCardSkeleton } from "@/components/blog/PostCard";
import { TournamentCard, TournamentCardSkeleton, TournamentListSkeleton } from "@/components/tournament/TournamentCard";
import { groupByGame, TournamentsByGame } from "@/components/tournament/TournamentsByGame";
import { useGameLabel } from "@/components/tournament/GameBadge";
import type { Tournament } from "@/lib/types";

const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

function compactINR(n: number) {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(1)} L`;
  return `₹${formatNumber(n)}`;
}

export function StatsStrip({ refreshKey }: { refreshKey: number }) {
  const { data } = useApi(() => tournamentsApi.publicStats(), `public-stats:${refreshKey}`, { cacheKey: cacheKeys.stats() });
  // Real numbers only, and only once they're big enough to mean something (same rule as the website).
  const items = data
    ? [
        data.prizesDistributed >= 10_000 && { label: "Prize money paid out", value: compactINR(data.prizesDistributed) },
        data.tournamentsHosted >= 25 && { label: "Tournaments hosted", value: formatNumber(data.tournamentsHosted) },
        data.playersRegistered >= 100 && { label: "Registered players", value: formatNumber(data.playersRegistered) },
        data.gamesSupported >= 3 && { label: "Games", value: String(data.gamesSupported) },
      ].filter((x): x is { label: string; value: string } => Boolean(x))
    : null;
  if (items && items.length < 2) return null;
  const cells = items ?? Array.from({ length: 4 }, () => null);
  return (
    <View accessibilityLabel="Platform statistics" style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      {cells.map((item, i) => (
        <View key={i} style={{ width: "50%", paddingVertical: 20, paddingLeft: i % 2 ? 16 : 0, paddingRight: i % 2 ? 0 : 16, borderLeftWidth: i % 2 ? 1 : 0, borderLeftColor: colors.border }}>
          {item ? (
            <>
              <Txt size={24} weight="semibold" display tabular>
                {item.value}
              </Txt>
              <Txt size={14} color="muted" style={{ marginTop: 4 }}>
                {item.label}
              </Txt>
            </>
          ) : (
            <>
              <Skeleton height={30} width={96} />
              <Skeleton height={14} width={120} style={{ marginTop: 8 }} />
            </>
          )}
        </View>
      ))}
    </View>
  );
}

/** Upcoming tournaments: one swipeable row per game (the game added first on top). */
export function UpcomingCarousel({ refreshKey }: { refreshKey: number }) {
  const { width } = useWindowDimensions();
  const { data, initialLoading } = useApi(() => tournamentsApi.list(UPCOMING_FILTERS), `upcoming:${refreshKey}`, { cacheKey: cacheKeys.tournaments(UPCOMING_FILTERS) });
  const { games } = useGames();
  const cardW = Math.round((width - 32) * 0.88);

  if (initialLoading)
    return (
      <View accessibilityLabel="Loading upcoming tournaments" style={{ width: cardW }}>
        <TournamentCardSkeleton />
      </View>
    );
  if (!data?.length) return <EmptyState icon={<CalendarClock size={24} color={colors.muted} />} title="No upcoming tournaments" description="New lobbies are added every day. Check back soon." />;

  return (
    <View style={{ gap: 28 }}>
      {groupByGame(data, games ?? []).map((g) => (
        <UpcomingGameRow key={g.gameId} gameId={g.gameId} items={g.items} cardW={cardW} />
      ))}
    </View>
  );
}

function UpcomingGameRow({ gameId, items, cardW }: { gameId: string; items: Tournament[]; cardW: number }) {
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
          accessibilityLabel={`Upcoming ${fullName} tournaments`}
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

/** Live tournaments, one section per game (the game added first on top). */
export function LiveNow({ refreshKey }: { refreshKey: number }) {
  const { data, initialLoading } = useApi(() => tournamentsApi.list(LIVE_FILTERS), `live:${refreshKey}`, { cacheKey: cacheKeys.tournaments(LIVE_FILTERS) });
  if (initialLoading) return <TournamentListSkeleton count={1} />;
  if (!data?.length) return <EmptyState icon={<Radio size={24} color={colors.muted} />} title="No matches live right now" description="Check upcoming tournaments and grab a slot." />;
  return <TournamentsByGame tournaments={data} />;
}

/** Two-column game tiles (same tiles as the website's games grid). */
export function GameSelector({ refreshKey }: { refreshKey: number }) {
  const { activeGames, loading } = useGames();
  const counts = useApi(() => gamesApi.tournamentCounts(), `game-counts:${refreshKey}`, { cacheKey: cacheKeys.gameCounts() });

  if (loading)
    return (
      <View accessibilityLabel="Loading games" style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={190} rounded={radius.lg} style={{ width: "47%", flexGrow: 1 }} />
        ))}
      </View>
    );
  if (!activeGames.length) return <EmptyState icon={<Gamepad2 size={24} color={colors.muted} />} title="No games yet" description="Games will appear here once tournaments are scheduled." />;

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
      {activeGames.map((g) => {
        const n = counts.data?.[g.id] ?? 0;
        return (
          <Pressable
            key={g.id}
            accessibilityRole="link"
            accessibilityLabel={g.name}
            onPress={() => router.push(gamePath(g))}
            style={({ pressed }) => ({ width: "47%", flexGrow: 1, overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: pressed ? alpha(colors.muted, 0.4) : colors.border, backgroundColor: colors.surface })}
          >
            <View style={{ aspectRatio: 4 / 3 }}>
              <Photo image={gameImage(g)} decorative style={fill} />
              <LinearGradient colors={["transparent", "transparent", colors.surface]} style={fill} />
              {counts.data && n > 0 ? (
                <View style={{ position: "absolute", right: 8, top: 8, borderRadius: radius.full, backgroundColor: alpha(colors.bg, 0.75), paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Txt size={11} weight="medium" color="success">
                    {n} open
                  </Txt>
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 12, paddingBottom: 12, paddingTop: 6 }}>
              <View style={{ flex: 1 }}>
                <Txt weight="medium" numberOfLines={2} lineHeight={19}>
                  {g.name}
                </Txt>
                <Txt size={12} color="muted" style={{ marginTop: 2 }}>
                  {PLATFORM_LABEL[g.platform]}
                  {counts.data && n === 0 ? " · No lobbies yet" : ""}
                </Txt>
              </View>
              <ArrowRight size={16} color={colors.muted} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export const STEPS = [
  { title: "Register for a lobby", text: "Pick a game, mode and time slot, then add your team name and in-game IDs. The entry fee, if any, is shown before you pay.", image: IMAGES.stepJoin },
  { title: "Get the room ID", text: "The room ID and password appear on the tournament page and your dashboard 15 minutes before start. Only registered teams can see them.", image: IMAGES.stepLobby },
  { title: "Play and check results", text: "Points are counted from the posted points system. The leaderboard goes up after the match, and prizes are credited once results are verified.", image: IMAGES.stepWin },
];

export function HowItWorks() {
  return (
    <View style={{ gap: 16 }}>
      {STEPS.map(({ title, text, image }, i) => (
        <View key={title} style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
          <View style={{ aspectRatio: 16 / 9 }}>
            <Photo image={image} style={fill} />
            <View style={{ position: "absolute", left: 12, top: 12, width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: alpha(colors.bg, 0.8), borderWidth: 1, borderColor: colors.border }}>
              <Txt size={14} weight="medium">
                {i + 1}
              </Txt>
            </View>
          </View>
          <View style={{ padding: 18 }}>
            <Txt weight="medium" accessibilityLabel={`Step ${i + 1}: ${title}`}>
              {title}
            </Txt>
            <Txt size={14} color="muted" lineHeight={21} style={{ marginTop: 6 }}>
              {text}
            </Txt>
          </View>
        </View>
      ))}
    </View>
  );
}

const POINTS = [
  { icon: Lock, title: "Payments", text: "Entry fees are paid through a payment gateway using UPI, cards or net banking. Your card details are not stored on our servers." },
  { icon: Wallet, title: "Prize payouts", text: "Winnings go to your UPI ID or bank account after results are verified. TDS is deducted where the law requires it." },
  { icon: Scale, title: "Skill-based only", text: "The entry fee and prize split are fixed before the match. Only your team's result decides the prize. There is no betting or wagering." },
  { icon: ShieldCheck, title: "Fair play", text: "Results are checked before prizes are released. Teams caught cheating are disqualified and the prize moves to the next eligible team." },
  { icon: Headset, title: "Support", text: "Questions or complaints can be raised from the Contact page. Grievance details are listed in our Privacy Policy." },
  { icon: FileCheck2, title: "Public policies", text: "Our Terms, Refund and Fair Play policies are open to read, so you know the rules before you register." },
];

const POLICIES: { href: Href; label: string }[] = [
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/fair-play", label: "Fair Play" },
];

export function TrustSection() {
  return (
    <View style={{ gap: 16 }}>
      <View style={{ minHeight: 290, justifyContent: "flex-end", overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }}>
        <Photo image={IMAGES.trust} opacity={0.8} style={fill} />
        <LinearGradient colors={[alpha(colors.bg, 0.1), alpha(colors.bg, 0.7), colors.bg]} style={fill} />
        <View style={{ padding: 18 }}>
          <View style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, borderRadius: radius.full, backgroundColor: alpha(colors.primary, 0.15), borderWidth: 1, borderColor: alpha(colors.primary, 0.25), paddingHorizontal: 10, paddingVertical: 4 }}>
            <ShieldCheck size={14} color={colors.primary} />
            <Txt size={12} weight="medium" color="primary">
              Before you join
            </Txt>
          </View>
          <Txt size={20} weight="semibold" display style={{ marginTop: 12 }}>
            Know the rules before you join.
          </Txt>
          <Txt size={14} lineHeight={21} style={{ marginTop: 6, color: alpha(colors.fg, 0.75) }}>
            Points system, prize split and refund terms are listed on each tournament page.
          </Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
            {POLICIES.map((p) => (
              <Pressable
                key={p.label}
                accessibilityRole="link"
                onPress={() => router.push(p.href)}
                style={{ flexDirection: "row", alignItems: "center", gap: 4, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: alpha(colors.bg, 0.6), paddingHorizontal: 12, paddingVertical: 7 }}
              >
                <Txt size={12} weight="medium">
                  {p.label}
                </Txt>
                <ArrowUpRight size={14} color={colors.fg} />
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      {POINTS.map(({ icon: Icon, title, text }) => (
        <View key={title} style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: alpha(colors.primary, 0.1), borderWidth: 1, borderColor: alpha(colors.primary, 0.2) }}>
              <Icon size={18} color={colors.primary} />
            </View>
            <Txt weight="medium">{title}</Txt>
          </View>
          <Txt size={14} color="muted" lineHeight={21} style={{ marginTop: 12 }}>
            {text}
          </Txt>
        </View>
      ))}
    </View>
  );
}

export function LatestNews({ refreshKey }: { refreshKey: number }) {
  const { data, initialLoading } = useApi(() => postsApi.latest("news", 3), `latest-news:${refreshKey}`, { cacheKey: cacheKeys.latestPosts("news", 3) });
  if (initialLoading) return <PostCardSkeleton />;
  if (!data?.length) return <EmptyState icon={<Newspaper size={24} color={colors.muted} />} title="No news yet" />;
  return (
    <View style={{ gap: 16 }}>
      {data.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </View>
  );
}

function A({ href, children }: { href: Href; children: string }) {
  return (
    <Txt size={14} style={{ color: colors.fg, textDecorationLine: "underline" }} onPress={() => router.push(href)} accessibilityRole="link">
      {children}
    </Txt>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <Txt size={14} color="muted" lineHeight={21}>
      {children}
    </Txt>
  );
}

/** Same questions and answers as the website's home FAQ. */
export const FAQ = [
  { id: "legal", title: "Is this betting or gambling?", content: <P>No. These are skill-based tournaments. The entry fee and prize split are fixed before the match, and prizes depend only on how your team performs. There is no betting, wagering or staking on GamesX Tournaments.</P> },
  { id: "age", title: "Who can participate?", content: <P>You must be 18 or older, live in India, and have your own account on the game you are registering for.</P> },
  { id: "games", title: "Which games do you support?", content: <P>The games we currently host are listed on the <A href={GAMES}>Games page</A>. Each game has its own lobbies, modes and rules.</P> },
  { id: "room", title: "When do I get the room ID and password?", content: <P>The room ID and password show up on the tournament page and in your dashboard 15 minutes before the scheduled start. Only registered teams can see them.</P> },
  { id: "prize", title: "How are prizes paid?", content: <P>Prizes are credited within 48 hours of results being published, after fair-play checks. TDS is deducted where the law requires it.</P> },
  { id: "refund", title: "Can I get a refund?", content: <P>Entry fees are refunded in full if a tournament is cancelled. See our <A href="/refund-policy">Refund Policy</A> for details.</P> },
  { id: "cheat", title: "What happens if someone cheats?", content: <P>Teams caught cheating are disqualified and may be banned. Read the <A href="/fair-play">Fair Play policy</A> to learn how we review reports.</P> },
];

export function Faq() {
  return <Accordion items={FAQ} />;
}
