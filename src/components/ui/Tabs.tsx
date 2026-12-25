import { Pressable, ScrollView, View } from "react-native";
import { alpha, colors, radius } from "@/theme";
import { Txt } from "./Txt";

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

/** Horizontal tab strip (scrolls sideways when the labels don't fit). */
export function Tabs({ items, value, onChange, label }: { items: TabItem[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={label} contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
      {items.map((t) => {
        const active = t.value === value;
        return (
          <Pressable
            key={t.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(t.value)}
            style={{ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: radius.full, borderWidth: 1, borderColor: active ? colors.primary : colors.border, backgroundColor: active ? alpha(colors.primary, 0.15) : "transparent", paddingHorizontal: 14, paddingVertical: 7 }}
          >
            <Txt size={14} weight="medium" color={active ? "primary" : "muted"}>
              {t.label}
            </Txt>
            {t.count !== undefined ? (
              <View style={{ minWidth: 20, alignItems: "center", borderRadius: radius.full, backgroundColor: active ? colors.primary : colors.surface2, paddingHorizontal: 6 }}>
                <Txt size={11} weight="semibold" color={active ? "primaryFg" : "muted"} tabular>
                  {t.count}
                </Txt>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
