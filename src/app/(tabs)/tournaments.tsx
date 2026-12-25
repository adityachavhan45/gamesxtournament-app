import { useState } from "react";
import { invalidateGames } from "@/hooks/useGames";
import { IMAGES } from "@/lib/images";
import { ListingIntro } from "@/components/layout/ListingIntro";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { TournamentsExplorer } from "@/components/tournament/TournamentsExplorer";

export default function TournamentsScreen() {
  const [rk, setRk] = useState(0);
  return (
    <Screen
      onRefresh={() => {
        invalidateGames();
        setRk((k) => k + 1);
      }}
    >
      <PageHero image={IMAGES.tournaments} eyebrow="Daily lobbies" title="Esports Tournaments" description="Upcoming and live custom-room lobbies for every game we host. Filter by game, team size and entry fee. All times in IST." />
      <Container style={{ paddingTop: 20 }}>
        <TournamentsExplorer refreshKey={rk} />
        <ListingIntro kind="tournaments" />
      </Container>
    </Screen>
  );
}
