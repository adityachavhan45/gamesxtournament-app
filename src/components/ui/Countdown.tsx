import { View, type StyleProp, type ViewStyle } from "react-native";
import { useNow } from "@/hooks/useNow";
import { splitDuration } from "@/lib/format";
import { colors, radius } from "@/theme";
import { Txt, type TxtProps } from "./Txt";

const pad = (n: number) => n.toString().padStart(2, "0");

/** compact: "2d 04h 12m" inline; blocks: four boxes (same as the website). */
export function Countdown({
  target,
  variant = "compact",
  endedLabel = "Started",
  style,
  textProps,
}: {
  target: string;
  variant?: "compact" | "blocks";
  endedLabel?: string;
  style?: StyleProp<ViewStyle>;
  textProps?: Omit<TxtProps, "children">;
}) {
  const now = useNow();
  const diff = new Date(target).getTime() - now;
  if (diff <= 0)
    return (
      <Txt weight="semibold" color="success" {...textProps}>
        {endedLabel}
      </Txt>
    );

  const { days, hours, minutes, seconds } = splitDuration(diff);

  if (variant === "blocks") {
    const parts = [
      { label: "Days", value: days },
      { label: "Hrs", value: hours },
      { label: "Min", value: minutes },
      { label: "Sec", value: seconds },
    ];
    return (
      <View accessibilityRole="timer" accessibilityLabel={`Starts in ${days} days ${hours} hours ${minutes} minutes`} style={[{ flexDirection: "row", gap: 6 }, style]}>
        {parts.map((p) => (
          <View key={p.label} style={{ flex: 1, alignItems: "center", borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2, paddingVertical: 6 }}>
            <Txt size={22} weight="semibold" display tabular>
              {pad(p.value)}
            </Txt>
            <Txt size={11} color="muted">
              {p.label}
            </Txt>
          </View>
        ))}
      </View>
    );
  }

  const text = days > 0 ? `${days}d ${pad(hours)}h ${pad(minutes)}m` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return (
    <Txt weight="semibold" tabular accessibilityRole="timer" {...textProps}>
      {text}
    </Txt>
  );
}
