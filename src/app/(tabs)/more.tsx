import type { ReactNode } from "react";
import { Linking, Pressable, View } from "react-native";
import { router, type Href } from "expo-router";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { BookOpen, ChevronRight, FileText, Gamepad2, Headset, Info, LogIn, LogOut, Newspaper, Radio, Receipt, Scale, ShieldCheck, Swords, UserPlus, type LucideIcon } from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { colors, radius } from "@/theme";
import { Logo } from "@/components/layout/Logo";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";
import { BLOG, GAMES, HOME, NEWS } from "@/lib/paths";

interface Item {
  href: Href;
  label: string;
  icon: LucideIcon;
}

/** Everything from the website's header menu and footer that isn't a bottom tab. */
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Play",
    items: [
      { href: "/tournaments", label: "All tournaments", icon: Swords },
      { href: { pathname: "/tournaments", params: { status: "live" } }, label: "Live now", icon: Radio },
      { href: GAMES, label: "Games", icon: Gamepad2 },
    ],
  },
  {
    title: "Read",
    items: [
      { href: NEWS, label: "News", icon: Newspaper },
      { href: BLOG, label: "Blog", icon: BookOpen },
    ],
  },
  {
    title: "Company",
    items: [
      { href: "/about", label: "About", icon: Info },
      { href: "/contact", label: "Contact", icon: Headset },
      { href: "/fair-play", label: "Fair Play", icon: ShieldCheck },
    ],
  },
  {
    title: "Legal",
    items: [
      { href: "/terms", label: "Terms", icon: Scale },
      { href: "/privacy", label: "Privacy", icon: FileText },
      { href: "/refund-policy", label: "Refund Policy", icon: Receipt },
    ],
  },
];

function YoutubeIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={20} height={20} fill={colors.muted}>
      <Path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.2 3-5.2 3Z" />
    </Svg>
  );
}
function InstagramIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={colors.muted} strokeWidth={2}>
      <Rect x={3} y={3} width={18} height={18} rx={5} />
      <Circle cx={12} cy={12} r={4} />
      <Circle cx={17.5} cy={6.5} r={1} fill={colors.muted} />
    </Svg>
  );
}
function DiscordIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={20} height={20} fill={colors.muted}>
      <Path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a13 13 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4a12.6 12.6 0 0 1-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8.5 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Zm7 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4Z" />
    </Svg>
  );
}

/** Same social links as the website's footer. */
const SOCIAL: { href: string; label: string; icon: ReactNode }[] = [
  { href: "https://youtube.com", label: "YouTube", icon: <YoutubeIcon /> },
  { href: "https://instagram.com", label: "Instagram", icon: <InstagramIcon /> },
  { href: "https://discord.com", label: "Discord", icon: <DiscordIcon /> },
];

function Row({ item, first }: { item: Item; first: boolean }) {
  const Icon = item.icon;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(item.href)}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: first ? 0 : 1, borderTopColor: colors.border, backgroundColor: pressed ? colors.surface2 : "transparent" })}
    >
      <Icon size={20} color={colors.muted} />
      <Txt weight="medium" style={{ flex: 1 }}>
        {item.label}
      </Txt>
      <ChevronRight size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function MoreScreen() {
  const { ready, user, logout } = useAuth();
  const toast = useToast();

  return (
    <Screen padded>
      {ready && !user ? (
        <View style={{ gap: 10, marginBottom: 24 }}>
          <Button href="/login" icon={<LogIn size={16} color={colors.primaryFg} />}>
            Login
          </Button>
          <Button href="/register" variant="outline" icon={<UserPlus size={16} color={colors.fg} />}>
            Create account
          </Button>
        </View>
      ) : null}

      {GROUPS.map((g) => (
        <View key={g.title} style={{ marginBottom: 20 }}>
          <Txt size={12} weight="semibold" style={{ marginBottom: 8, textTransform: "uppercase", letterSpacing: 1, color: colors.fg }}>
            {g.title}
          </Txt>
          <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
            {g.items.map((item, i) => (
              <Row key={item.label} item={item} first={i === 0} />
            ))}
          </View>
        </View>
      ))}

      {user ? (
        <Button
          variant="danger"
          icon={<LogOut size={16} color={colors.danger} />}
          onPress={async () => {
            await logout();
            toast.success("Logged out");
            router.navigate(HOME);
          }}
        >
          Log out
        </Button>
      ) : null}

      <View style={{ marginTop: 32, gap: 14, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 24 }}>
        <Logo />
        <Txt size={14} color="muted" lineHeight={21}>
          An independent esports tournament organiser for mobile and PC games, based in India.
        </Txt>
        <View accessibilityLabel="Social media" style={{ flexDirection: "row", gap: 8 }}>
          {SOCIAL.map((s) => (
            <Pressable
              key={s.label}
              accessibilityRole="link"
              accessibilityLabel={`GamesX Tournaments on ${s.label}`}
              onPress={() => Linking.openURL(s.href)}
              style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radius.md, borderWidth: 1, borderColor: colors.border }}
            >
              {s.icon}
            </Pressable>
          ))}
        </View>
        <Txt size={12} color="muted">
          © 2026 GamesX Tournaments. All rights reserved.
        </Txt>
        <Txt size={12} style={{ color: "rgba(161,161,170,0.7)" }}>
          Game names and trademarks belong to their respective owners. GamesX Tournaments is not affiliated with or endorsed by any game publisher.
        </Txt>
      </View>
    </Screen>
  );
}
