import { useState, type ReactNode } from "react";
import { RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/theme";

/**
 * Scrollable page with pull-to-refresh. `onRefresh` may return a promise; the spinner stays until it settles.
 * `padded` adds the usual 16px side padding (the website's `px-4`).
 */
export function Screen({ children, onRefresh, padded = false, contentStyle }: { children: ReactNode; onRefresh?: () => unknown; padded?: boolean; contentStyle?: StyleProp<ViewStyle> }) {
  const [refreshing, setRefreshing] = useState(false);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[{ paddingBottom: 32 }, padded && { paddingHorizontal: 16, paddingTop: 16 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface2}
            onRefresh={async () => {
              setRefreshing(true);
              try {
                await onRefresh();
              } finally {
                // Give the refetches a moment so the spinner doesn't just flash.
                setTimeout(() => setRefreshing(false), 600);
              }
            }}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

/** Centred column with side padding (the website's `mx-auto max-w-6xl px-4`). */
export function Container({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ paddingHorizontal: 16 }, style]}>{children}</View>;
}
