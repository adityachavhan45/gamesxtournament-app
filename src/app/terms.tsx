import { Stack } from "expo-router";
import { terms } from "@/components/legal/content";
import { LegalLayout } from "@/components/legal/LegalText";

export default function PolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Terms" }} />
      <LegalLayout page={terms} />
    </>
  );
}
