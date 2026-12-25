import { Image } from "expo-image";
import { View } from "react-native";
import { radius } from "@/theme";
import { Txt } from "@/components/ui/Txt";

/** The GamesX trophy logo (same file as the website's public/gamesxtournament.webp). */
export function LogoMark({ size = 36 }: { size?: number }) {
  return <Image source={require("../../../assets/images/logo.webp")} style={{ width: size, height: size, borderRadius: radius.lg }} contentFit="cover" accessible={false} />;
}

export function Logo() {
  return (
    <View accessible accessibilityLabel="GamesX Tournaments" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <LogoMark />
      <Txt size={17} weight="semibold" display>
        GamesX <Txt size={17} weight="semibold" display color="muted">Tournaments</Txt>
      </Txt>
    </View>
  );
}
