import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { router, type Href } from "expo-router";
import { alpha, colors, radius } from "@/theme";
import { Txt } from "./Txt";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export interface ButtonProps {
  children: ReactNode;
  onPress?: () => void;
  /** Navigates instead of onPress (like the website's LinkButton). */
  href?: Href;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  /** Icon after the label. */
  iconRight?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const SIZES: Record<Size, { h: number; px: number; font: number }> = {
  sm: { h: 36, px: 12, font: 13 },
  md: { h: 44, px: 16, font: 15 },
  lg: { h: 50, px: 20, font: 16 },
};

function look(variant: Variant, pressed: boolean): { bg: string; border: string; fg: string } {
  switch (variant) {
    case "primary":
      return { bg: pressed ? "#ea6a0c" : colors.primary, border: "transparent", fg: colors.primaryFg };
    case "secondary":
      return { bg: pressed ? colors.border : colors.surface2, border: "transparent", fg: colors.fg };
    case "outline":
      return { bg: pressed ? colors.surface2 : "transparent", border: colors.border, fg: colors.fg };
    case "danger":
      return { bg: pressed ? alpha(colors.danger, 0.25) : alpha(colors.danger, 0.15), border: alpha(colors.danger, 0.4), fg: colors.danger };
    default:
      return { bg: pressed ? colors.surface2 : "transparent", border: "transparent", fg: colors.muted };
  }
}

export function Button({ children, onPress, href, variant = "primary", size = "md", icon, iconRight, loading, disabled, fullWidth, style, accessibilityLabel }: ButtonProps) {
  const s = SIZES[size];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={() => {
        if (href) router.push(href);
        else onPress?.();
      }}
      style={({ pressed }) => {
        const l = look(variant, pressed);
        return [
          {
            minHeight: s.h,
            paddingHorizontal: s.px,
            borderRadius: radius.md,
            backgroundColor: l.bg,
            borderWidth: 1,
            borderColor: l.border,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: off && !loading ? 0.5 : 1,
            alignSelf: fullWidth ? "stretch" : "auto",
          },
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const l = look(variant, pressed);
        return loading ? (
          <ActivityIndicator color={l.fg} size="small" />
        ) : (
          <>
            {icon ? <View>{icon}</View> : null}
            {typeof children === "string" ? (
              <Txt size={s.font} weight="semibold" style={{ color: l.fg }} numberOfLines={1}>
                {children}
              </Txt>
            ) : (
              children
            )}
            {iconRight ? <View>{iconRight}</View> : null}
          </>
        );
      }}
    </Pressable>
  );
}
