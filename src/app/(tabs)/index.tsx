import { useState } from "react";
import { View } from "react-native";
import { invalidateGames } from "@/hooks/useGames";
import { Screen } from "@/components/layout/Screen";
import { Section } from "@/components/layout/Section";
import { LiveBadge } from "@/components/ui/Badge";
import { Txt } from "@/components/ui/Txt";
import { Hero } from "@/components/home/Hero";
import { Faq, GameSelector, HowItWorks, LatestNews, LiveNow, StatsStrip, TrustSection, UpcomingCarousel } from "@/components/home/HomeSections";
import { GAMES, NEWS } from "@/lib/paths";

/** Same sections, in the same order, as the website's home page. */
export default function HomeScreen() {
  const [rk, setRk] = useState(0);
  return (
    <Screen
      onRefresh={() => {
        invalidateGames();
        setRk((k) => k + 1);
      }}
    >
      <Hero refreshKey={rk} />
      <StatsStrip refreshKey={rk} />
      <Section title="Upcoming tournaments" subtitle="Sorted by start time. All times are in IST." action={{ href: "/tournaments", label: "View all" }}>
        <UpcomingCarousel refreshKey={rk} />
      </Section>
      <Section
        title={
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <Txt size={21} weight="semibold" display accessibilityRole="header">
              Live now
            </Txt>
            <LiveBadge />
          </View>
        }
        action={{ href: { pathname: "/tournaments", params: { status: "live" } }, label: "All live" }}
      >
        <LiveNow refreshKey={rk} />
      </Section>
      <Section title="Games" subtitle="Pick a game to see its open lobbies." action={{ href: GAMES, label: "All games" }}>
        <GameSelector refreshKey={rk} />
      </Section>
      <Section title="How it works">
        <HowItWorks />
      </Section>
      <Section title="How we keep it fair" subtitle="Worth a read before you pay an entry fee.">
        <TrustSection />
      </Section>
      <Section title="Latest news" action={{ href: NEWS, label: "All news" }}>
        <LatestNews refreshKey={rk} />
      </Section>
      <Section title="Frequently asked questions">
        <Faq />
      </Section>
    </Screen>
  );
}
