import { Stack } from "expo-router";
import { fairPlay } from "@/components/legal/content";
import { LegalLayout } from "@/components/legal/LegalText";

export default function PolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Fair Play" }} />
      <LegalLayout page={fairPlay} />
    </>
  );
}
