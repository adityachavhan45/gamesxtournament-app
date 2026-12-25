import { useEffect, useState } from "react";
import { Animated, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { colors, radius } from "@/theme";

/** Grey pulsing placeholder while data loads. */
export function Skeleton({ height = 16, width = "100%", style, rounded = radius.md }: { height?: DimensionValue; width?: DimensionValue; style?: StyleProp<ViewStyle>; rounded?: number }) {
  const [opacity] = useState(() => new Animated.Value(0.55));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ height, width, borderRadius: rounded, backgroundColor: colors.surface2, opacity }, style]} />;
}

export function SkeletonList({ count = 3, height = 64, gap = 10 }: { count?: number; height?: number; gap?: number }) {
  return (
    <View accessibilityLabel="Loading" style={{ gap }}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} height={height} rounded={radius.lg} />
      ))}
    </View>
  );
}
