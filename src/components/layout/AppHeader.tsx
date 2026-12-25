import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth";
import { alpha, colors, radius } from "@/theme";
import { Button } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { Logo } from "./Logo";
import { HOME } from "@/lib/paths";

/** Top bar of the tab screens: logo on the left, Login or the player's avatar on the right (the website's header on phones). */
export function AppHeader() {
  const insets = useSafeAreaInsets();
  const { ready, user } = useAuth();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: alpha(colors.bg, 0.97), borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <View style={{ height: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 }}>
        <Pressable accessibilityRole="link" accessibilityLabel="GamesX Tournaments home" onPress={() => router.navigate(HOME)}>
          <Logo />
        </Pressable>
        {!ready ? null : user ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Profile of ${user.name}`}
            onPress={() => router.navigate("/profile")}
            style={{ width: 36, height: 36, borderRadius: radius.full, alignItems: "center", justifyContent: "center", backgroundColor: alpha(colors.primary, 0.2) }}
          >
            <Txt weight="semibold" display color="primary">
              {user.name.charAt(0).toUpperCase()}
            </Txt>
          </Pressable>
        ) : (
          <Button size="sm" href="/login">
            Login
          </Button>
        )}
      </View>
    </View>
  );
}
