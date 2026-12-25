import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { router, type Href } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { colors } from "@/theme";
import { Txt } from "@/components/ui/Txt";

/** Home-page section: title + "View all" link on one line, subtitle below (same as the website). */
export function Section({ title, subtitle, action, children }: { title: ReactNode; subtitle?: string; action?: { href: Href; label: string }; children: ReactNode }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 36 }}>
      <View style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <View style={{ flexShrink: 1 }}>
            {typeof title === "string" ? (
              <Txt size={21} weight="semibold" display accessibilityRole="header">
                {title}
              </Txt>
            ) : (
              title
            )}
          </View>
          {action ? <TextLink href={action.href} label={action.label} /> : null}
        </View>
        {subtitle ? (
          <Txt size={14} color="muted" style={{ marginTop: 4 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** "View all →" style link. */
export function TextLink({ href, label, color = "muted", arrow = true }: { href: Href; label: string; color?: "muted" | "primary"; arrow?: boolean }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(href)} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Txt size={14} weight="medium" color={color}>
        {label}
      </Txt>
      {arrow ? <ArrowRight size={16} color={colors[color]} /> : null}
    </Pressable>
  );
}
