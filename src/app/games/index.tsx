import { useState } from "react";
import { Stack } from "expo-router";
import { invalidateGames } from "@/hooks/useGames";
import { IMAGES } from "@/lib/images";
import { ListingIntro } from "@/components/layout/ListingIntro";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { GamesIndex } from "@/components/game/GamesIndex";

export default function GamesScreen() {
  const [rk, setRk] = useState(0);
  return (
    <Screen
      onRefresh={() => {
        invalidateGames();
        setRk((k) => k + 1);
      }}
    >
      <Stack.Screen options={{ title: "Games" }} />
      <PageHero image={IMAGES.stadium} eyebrow="Pick your game" title="Tournament Games" description="Every game we host esports tournaments for. Open one to see its modes, maps and upcoming lobbies." />
      <Container style={{ paddingTop: 20 }}>
        <GamesIndex refreshKey={rk} />
        <ListingIntro kind="games" />
      </Container>
    </Screen>
  );
}
