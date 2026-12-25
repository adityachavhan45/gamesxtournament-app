import { Stack } from "expo-router";
import { privacy } from "@/components/legal/content";
import { LegalLayout } from "@/components/legal/LegalText";

export default function PolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Privacy" }} />
      <LegalLayout page={privacy} />
    </>
  );
}
