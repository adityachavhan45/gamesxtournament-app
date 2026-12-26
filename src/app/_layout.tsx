import { useEffect } from "react";
import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
// One import per weight, so only these six font files go into the app.
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { InterTight_600SemiBold } from "@expo-google-fonts/inter-tight/600SemiBold";
import { InterTight_700Bold } from "@expo-google-fonts/inter-tight/700Bold";
import { AuthProvider } from "@/lib/auth";
import { colors, fonts } from "@/theme";
import { ToastProvider } from "@/components/ui/Toast";

void SplashScreen.preventAutoHideAsync();

/** Dark navigation chrome in the website's colours. */
const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, primary: colors.primary, background: colors.bg, card: colors.bg, text: colors.fg, border: colors.border, notification: colors.primary },
};

export default function RootLayout() {
  const [loaded, failed] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, InterTight_600SemiBold, InterTight_700Bold });

  useEffect(() => {
    if (loaded || failed) void SplashScreen.hideAsync();
  }, [loaded, failed]);

  if (!loaded && !failed) return null;

  return (
    <ThemeProvider value={theme}>
      <ToastProvider>
        <AuthProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.fg,
              headerTitleStyle: { fontFamily: fonts.display, fontSize: 17 },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: "minimal",
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ title: "Log in", presentation: "modal" }} />
            <Stack.Screen name="register" options={{ title: "Create account", presentation: "modal" }} />
            {/* Titles while the page loads (or is not found); without them the header shows the route name, e.g. "tournaments/[id]". */}
            <Stack.Screen name="tournaments/[id]" options={{ title: "Tournament" }} />
            <Stack.Screen name="leaderboard/[id]" options={{ title: "Leaderboard" }} />
            <Stack.Screen name="games/[id]" options={{ title: "Game" }} />
            <Stack.Screen name="blog/[slug]" options={{ title: "Blog" }} />
            <Stack.Screen name="news/[slug]" options={{ title: "News" }} />
          </Stack>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
