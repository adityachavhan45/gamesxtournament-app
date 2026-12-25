import { Tabs } from "expo-router/tabs";
import { House, Menu, Swords, Trophy, User } from "lucide-react-native";
import { colors, fonts } from "@/theme";
import { AppHeader } from "@/components/layout/AppHeader";

/** Bottom tabs = the website's phone bottom nav (Home, Tournaments, My Matches, Profile) + "More" for the rest of the menu. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        header: () => <AppHeader />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="tournaments" options={{ title: "Tournaments", tabBarIcon: ({ color, size }) => <Swords color={color} size={size} /> }} />
      <Tabs.Screen name="dashboard" options={{ title: "My Matches", tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
      <Tabs.Screen name="more" options={{ title: "More", tabBarIcon: ({ color, size }) => <Menu color={color} size={size} /> }} />
    </Tabs>
  );
}
