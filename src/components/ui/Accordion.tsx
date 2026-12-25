import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { colors, radius } from "@/theme";
import { Txt } from "./Txt";

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: "hidden" }}>
      {items.map((item, i) => {
        const expanded = open === item.id;
        return (
          <View key={item.id} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.border }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : item.id)}
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 16, paddingVertical: 14 }}
            >
              <Txt weight="medium" style={{ flex: 1 }}>
                {item.title}
              </Txt>
              <ChevronDown size={18} color={colors.muted} style={{ transform: [{ rotate: expanded ? "180deg" : "0deg" }] }} />
            </Pressable>
            {expanded ? <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>{typeof item.content === "string" ? <Txt size={14} color="muted">{item.content}</Txt> : item.content}</View> : null}
          </View>
        );
      })}
    </View>
  );
}
