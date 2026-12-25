import { View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/theme";

export function Progress({ value, max, label, style }: { value: number; max: number; label: string; style?: StyleProp<ViewStyle> }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const fill = pct >= 100 ? colors.muted : pct >= 85 ? colors.warning : colors.primary;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max, now: value }}
      style={[{ height: 6, width: "100%", overflow: "hidden", borderRadius: 999, backgroundColor: colors.surface2 }, style]}
    >
      <View style={{ height: "100%", width: `${pct}%`, borderRadius: 999, backgroundColor: fill }} />
    </View>
  );
}
