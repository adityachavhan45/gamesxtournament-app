import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { router, type Href } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { useAuth } from "@/lib/auth";
import { GoogleCancelledError } from "@/lib/googleSignIn";
import { IMAGES } from "@/lib/images";
import type { User } from "@/lib/types";
import { alpha, colors, radius } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Screen } from "@/components/layout/Screen";
import { Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

/** Google's multicolour "G" mark (brand colours required by Google's branding rules). */
function GoogleMark() {
  return (
    <Svg viewBox="0 0 48 48" width={20} height={20}>
      <Path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <Path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <Path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <Path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </Svg>
  );
}

/** Only in-app paths, never anything else. */
function safeNext(next?: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

/**
 * Player login AND sign-up: Google only (same as the website). The backend verifies the token and saves
 * the player in the `players` table (new account on first login). Phone, IGN and game IDs go on Profile.
 */
export function GoogleAuth({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onSuccess(user: User) {
    toast.success(`Welcome, ${user.name.split(" ")[0]}!`);
    // New players (no phone/IGN yet) go to Profile first to finish their details.
    const incomplete = !user.phone || !user.ign;
    if (router.canGoBack()) router.back();
    router.push((incomplete ? "/profile" : safeNext(next)) as Href);
  }

  async function press() {
    setError(null);
    setLoading(true);
    try {
      onSuccess(await loginWithGoogle());
    } catch (e) {
      if (!(e instanceof GoogleCancelledError)) setError(e instanceof Error ? e.message : "Google login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ gap: 16 }}>
      {error ? (
        <View accessibilityRole="alert" style={{ borderRadius: radius.md, borderWidth: 1, borderColor: alpha(colors.danger, 0.4), backgroundColor: alpha(colors.danger, 0.1), paddingHorizontal: 12, paddingVertical: 10 }}>
          <Txt size={14} color="danger">
            {error}
          </Txt>
        </View>
      ) : null}
      <Button variant="outline" size="lg" fullWidth loading={loading} icon={<GoogleMark />} onPress={press}>
        {mode === "register" ? "Sign up with Google" : "Continue with Google"}
      </Button>
      <Txt size={12} color="muted" center>
        {mode === "register" ? "We'll create your account from your Google profile." : "New here? Your account is created on your first Google login."}
      </Txt>
    </View>
  );
}

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Screen>
      <View style={{ height: 200, overflow: "hidden", justifyContent: "flex-end" }}>
        <Photo image={IMAGES.auth} decorative style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <LinearGradient colors={[alpha(colors.bg, 0.1), alpha(colors.bg, 0.6), colors.bg]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
        <Txt size={20} weight="semibold" display style={{ padding: 16 }}>
          Daily custom-room tournaments for mobile and PC players.
        </Txt>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 20 }}>
          <Txt size={28} weight="semibold" display accessibilityRole="header">
            {title}
          </Txt>
          {subtitle ? (
            <Txt size={14} color="muted" style={{ marginTop: 4 }}>
              {subtitle}
            </Txt>
          ) : null}
          <View style={{ marginTop: 24 }}>{children}</View>
        </View>
        {footer ? <View style={{ marginTop: 16, alignItems: "center" }}>{footer}</View> : null}
      </View>
    </Screen>
  );
}
