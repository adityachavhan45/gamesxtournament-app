import { useState } from "react";
import { Stack } from "expo-router";
import { IMAGES } from "@/lib/images";
import { ListingIntro } from "@/components/layout/ListingIntro";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { PostsIndex } from "@/components/blog/PostsIndex";

export default function NewsScreen() {
  const [rk, setRk] = useState(0);
  return (
    <Screen onRefresh={() => setRk((k) => k + 1)}>
      <Stack.Screen options={{ title: "News" }} />
      <PageHero image={IMAGES.news} eyebrow="From the GamesX Tournaments team" title="Esports News" description="Announcements, schedules, results and fair-play updates from GamesX Tournaments." />
      <Container style={{ paddingTop: 20 }}>
        <PostsIndex type="news" refreshKey={rk} />
        <ListingIntro kind="news" />
      </Container>
    </Screen>
  );
}
