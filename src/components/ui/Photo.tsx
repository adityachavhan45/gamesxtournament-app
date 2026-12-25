import { useState } from "react";
import { Image } from "expo-image";
import type { StyleProp, ViewStyle } from "react-native";
import { colors } from "@/theme";
import type { SiteImage } from "@/lib/images";

/** Remote photo that falls back to `image.fallback` if it fails to load (same as the website's Photo). */
export function Photo({ image, style, opacity = 1, decorative }: { image: SiteImage; style?: StyleProp<ViewStyle>; opacity?: number; decorative?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  const src = failed === image.src && image.fallback ? image.fallback.src : image.src;
  return (
    <Image
      source={{ uri: src }}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      accessible={!decorative}
      accessibilityLabel={decorative ? undefined : image.alt}
      onError={() => setFailed(image.src)}
      style={[{ backgroundColor: colors.surface2, opacity }, style as object]}
    />
  );
}
