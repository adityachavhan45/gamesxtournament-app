import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, Info, XCircle } from "lucide-react-native";
import { colors, radius } from "@/theme";
import { Txt } from "./Txt";

type Kind = "success" | "error" | "info";
interface ToastItem {
  id: number;
  kind: Kind;
  title: string;
  description?: string;
}
interface ToastApi {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICON = { success: CheckCircle2, error: XCircle, info: Info };
const TINT = { success: colors.success, error: colors.danger, info: colors.accent };

/** Small messages at the top of the screen, like the website's toasts. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const insets = useSafeAreaInsets();

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const push = useCallback(
    (kind: Kind, title: string, description?: string) => {
      const id = nextId.current++;
      setItems((list) => [...list.slice(-2), { id, kind, title, description }]);
      setTimeout(() => dismiss(id), kind === "error" ? 6000 : 4000);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (t, d) => push("success", t, d),
      error: (t, d) => push("error", t, d),
      info: (t, d) => push("info", t, d),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <View pointerEvents="box-none" style={{ position: "absolute", left: 12, right: 12, top: insets.top + 8, gap: 8 }}>
        {items.map((t) => {
          const Icon = ICON[t.kind];
          return (
            <Pressable
              key={t.id}
              onPress={() => dismiss(t.id)}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              style={{ flexDirection: "row", gap: 10, alignItems: "flex-start", backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 12, shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 }}
            >
              <Icon size={20} color={TINT[t.kind]} />
              <View style={{ flex: 1 }}>
                <Txt size={14} weight="semibold">
                  {t.title}
                </Txt>
                {t.description ? (
                  <Txt size={13} color="muted">
                    {t.description}
                  </Txt>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
