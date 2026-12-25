import { Stack } from "expo-router";
import { refund } from "@/components/legal/content";
import { LegalLayout } from "@/components/legal/LegalText";

export default function PolicyScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Refund Policy" }} />
      <LegalLayout page={refund} />
    </>
  );
}
