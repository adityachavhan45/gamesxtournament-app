import { useEffect, useState, type ReactNode } from "react";
import { Animated, View, type StyleProp, type ViewStyle } from "react-native";
import { alpha, colors, radius } from "@/theme";
import { Txt } from "./Txt";

export type BadgeTone = "neutral" | "primary" | "accent" | "success" | "danger" | "warning";

function toneColors(tone: BadgeTone) {
  if (tone === "neutral") return { bg: colors.surface2, fg: colors.muted, border: colors.border };
  const c = colors[tone];
  return { bg: alpha(c, 0.1), fg: c, border: alpha(c, 0.2) };
}

export function Badge({ tone = "neutral", children, style }: { tone?: BadgeTone; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = toneColors(tone);
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", borderRadius: radius.sm, borderWidth: 1, borderColor: t.border, backgroundColor: t.bg, paddingHorizontal: 8, paddingVertical: 2 }, style]}>
      {typeof children === "string" || typeof children === "number" ? (
        <Txt size={12} weight="medium" style={{ color: t.fg }}>
          {children}
        </Txt>
      ) : (
        children
      )}
    </View>
  );
}

/** Blinking dot (the website's `animate-live-pulse`). */
export function PulseDot({ color = colors.danger, size = 6 }: { color?: string; size?: number }) {
  const [opacity] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={{ width: size, height: size, borderRadius: size, backgroundColor: color, opacity }} />;
}

export function LiveBadge({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", borderRadius: radius.sm, borderWidth: 1, borderColor: alpha(colors.danger, 0.25), backgroundColor: alpha(colors.danger, 0.1), paddingHorizontal: 8, paddingVertical: 2 }, style]}>
      <PulseDot />
      <Txt size={12} weight="medium" color="danger">
        Live
      </Txt>
    </View>
  );
}
