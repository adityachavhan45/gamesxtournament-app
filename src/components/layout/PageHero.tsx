import type { ReactNode } from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { alpha, colors } from "@/theme";
import type { SiteImage } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";
import { Txt } from "@/components/ui/Txt";

/** Page header with a photo backdrop and a dark scrim so the text stays readable (same as the website). */
export function PageHero({ image, title, description, eyebrow, children }: { image: SiteImage; title: string; description?: ReactNode; eyebrow?: string; children?: ReactNode }) {
  return (
    <View style={{ overflow: "hidden", borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <Photo image={image} decorative opacity={0.6} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(colors.bg, 0.4) }} />
      <LinearGradient colors={[alpha(colors.bg, 0.2), alpha(colors.bg, 0.7), colors.bg]} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ paddingHorizontal: 16, paddingTop: 56, paddingBottom: 28 }}>
        {eyebrow ? (
          <Txt size={14} weight="medium" color="primary" style={{ marginBottom: 8 }}>
            {eyebrow}
          </Txt>
        ) : null}
        <Txt size={30} weight="semibold" display accessibilityRole="header">
          {title}
        </Txt>
        {description ? (
          typeof description === "string" ? (
            <Txt size={16} lineHeight={24} style={{ marginTop: 10, color: alpha(colors.fg, 0.8) }}>
              {description}
            </Txt>
          ) : (
            <View style={{ marginTop: 10 }}>{description}</View>
          )
        ) : null}
        {children}
      </View>
    </View>
  );
}
