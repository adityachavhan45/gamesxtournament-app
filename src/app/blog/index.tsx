import { useState } from "react";
import { Stack } from "expo-router";
import { IMAGES } from "@/lib/images";
import { ListingIntro } from "@/components/layout/ListingIntro";
import { PageHero } from "@/components/layout/PageHero";
import { Container, Screen } from "@/components/layout/Screen";
import { PostsIndex } from "@/components/blog/PostsIndex";

export default function BlogScreen() {
  const [rk, setRk] = useState(0);
  return (
    <Screen onRefresh={() => setRk((k) => k + 1)}>
      <Stack.Screen options={{ title: "Blog" }} />
      <PageHero image={IMAGES.blog} eyebrow="Guides & tips" title="Blog" description="Guides, tips and platform deep-dives for esports tournament players." />
      <Container style={{ paddingTop: 20 }}>
        <PostsIndex type="blog" refreshKey={rk} />
        <ListingIntro kind="blog" />
      </Container>
    </Screen>
  );
}
