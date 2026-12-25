import type { ReactNode } from "react";
import { View } from "react-native";
import { router, type Href } from "expo-router";
import { colors } from "@/theme";
import { Txt } from "@/components/ui/Txt";

type Kind = "tournaments" | "games" | "blog" | "news";

function A({ href, children }: { href: Href; children: string }) {
  return (
    <Txt size={14} accessibilityRole="link" onPress={() => router.push(href)} style={{ color: colors.fg, textDecorationLine: "underline" }}>
      {children}
    </Txt>
  );
}

function P({ children }: { children: ReactNode }) {
  return (
    <Txt size={14} color="muted" lineHeight={22}>
      {children}
    </Txt>
  );
}

/** Same explainer text the website shows under each listing. */
const COPY: Record<Kind, { heading: string; body: ReactNode }> = {
  tournaments: {
    heading: "How GamesX tournaments work",
    body: (
      <>
        <P>Every tournament on GamesX Tournaments is a custom-room lobby for one game. Before you register, the tournament page shows the entry fee, prize pool and prize split, team size, map, start time in IST and the points system.</P>
        <P>Register your team with your in-game IDs. The room ID and password appear on the tournament page and in your dashboard 15 minutes before the start, and only registered teams can see them. After the match the leaderboard is published, and prizes are credited within 48 hours of results after fair-play checks.</P>
        <P>
          If a tournament is cancelled, the entry fee is refunded in full. Players must be 18 or older and live in India. Read the <A href="/fair-play">Fair Play Policy</A> and <A href="/refund-policy">Refund Policy</A> before you join.
        </P>
      </>
    ),
  },
  games: {
    heading: "Choosing a game",
    body: <P>Each game page shows the platform (mobile or PC), the team sizes we run (solo, duo or squad), the maps and modes, and every upcoming lobby for that game. Pick the game you play, then open a tournament to see its entry fee and prize split.</P>,
  },
  blog: {
    heading: "About the GamesX Tournaments blog",
    body: (
      <P>
        The blog is where the GamesX Tournaments team publishes guides for tournament players. For match rules see the <A href="/fair-play">Fair Play Policy</A>, and for entry fee questions see the <A href="/refund-policy">Refund Policy</A>.
      </P>
    ),
  },
  news: {
    heading: "About GamesX Tournaments news",
    body: (
      <P>
        News covers new tournaments and schedules, results, rule changes and fair-play updates. All times are in IST. To join a lobby, go to <A href="/tournaments">Tournaments</A>.
      </P>
    ),
  },
};

export function ListingIntro({ kind }: { kind: Kind }) {
  const copy = COPY[kind];
  return (
    <View style={{ marginTop: 40, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 28 }}>
      <Txt size={19} weight="semibold" display accessibilityRole="header">
        {copy.heading}
      </Txt>
      <View style={{ marginTop: 10, gap: 12 }}>{copy.body}</View>
    </View>
  );
}
