import type { ReactNode } from "react";
import { View } from "react-native";
import { colors, radius } from "@/theme";
import { Txt } from "./Txt";

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: "center", gap: 8, borderRadius: radius.lg, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border, paddingHorizontal: 20, paddingVertical: 32 }}>
      {icon ? <View style={{ width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface2, marginBottom: 4 }}>{icon}</View> : null}
      <Txt weight="semibold" center>
        {title}
      </Txt>
      {description ? (
        <Txt size={13} color="muted" center>
          {description}
        </Txt>
      ) : null}
      {action ? <View style={{ marginTop: 8 }}>{action}</View> : null}
    </View>
  );
}
