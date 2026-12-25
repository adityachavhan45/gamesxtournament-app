import { useState, type ReactNode } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, KeyRound, Lock } from "lucide-react-native";
import type { Tournament } from "@/lib/types";
import { useNow } from "@/hooks/useNow";
import { alpha, colors, radius } from "@/theme";
import { Countdown } from "@/components/ui/Countdown";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

const RELEASE_MS = 15 * 60_000;

function CopyField({ label, value, copied, onCopy }: { label: string; value: string; copied: boolean; onCopy: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bg, paddingHorizontal: 12, paddingVertical: 8 }}>
      <View style={{ flex: 1 }}>
        <Txt size={12} color="muted">
          {label}
        </Txt>
        <Txt size={18} weight="semibold" selectable style={{ fontFamily: "monospace" }}>
          {value}
        </Txt>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copied ? `${label} copied` : `Copy ${label}`}
        onPress={onCopy}
        style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radius.sm, borderWidth: 1, borderColor: copied ? colors.success : colors.border }}
      >
        {copied ? <Check size={18} color={colors.success} /> : <Copy size={18} color={colors.muted} />}
      </Pressable>
    </View>
  );
}

export function RoomDetailsCard({ tournament: t, registered, style }: { tournament: Pick<Tournament, "startTime" | "status" | "roomId" | "roomPass">; registered: boolean; style?: StyleProp<ViewStyle> }) {
  const now = useNow();
  const toast = useToast();
  const [copied, setCopied] = useState<string | null>(null);
  const releaseAt = new Date(new Date(t.startTime).getTime() - RELEASE_MS).toISOString();
  const ended = t.status === "completed" || t.status === "cancelled";

  async function copy(key: string, value: string, label: string) {
    await Clipboard.setStringAsync(value);
    setCopied(key);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
  }

  let body: ReactNode;
  if (ended) {
    body = (
      <Txt size={14} color="muted">
        This tournament has {t.status === "completed" ? "ended" : "been cancelled"}.
      </Txt>
    );
  } else if (!registered) {
    body = (
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <Lock size={20} color={colors.muted} />
        <Txt size={14} color="muted" style={{ flex: 1 }}>
          Room ID and password are visible only to registered teams, 15 minutes before the start.
        </Txt>
      </View>
    );
  } else if (t.roomId && t.roomPass) {
    body = (
      <View style={{ gap: 8 }}>
        <CopyField label="Room ID" value={t.roomId} copied={copied === "id"} onCopy={() => copy("id", t.roomId!, "Room ID")} />
        <CopyField label="Password" value={t.roomPass} copied={copied === "pass"} onCopy={() => copy("pass", t.roomPass!, "Password")} />
        <Txt size={12} color="warning">
          Do not share these details. Sharing leads to disqualification.
        </Txt>
      </View>
    );
  } else if (now >= new Date(releaseAt).getTime()) {
    body = (
      <Txt size={14} color="muted">
        Room details will be published any moment. Stay on this page.
      </Txt>
    );
  } else {
    body = (
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Lock size={16} color={colors.muted} />
          <Txt size={14} color="muted">
            Unlocks 15 minutes before start
          </Txt>
        </View>
        <Countdown target={releaseAt} variant="blocks" endedLabel="Releasing…" />
      </View>
    );
  }

  return (
    <View style={[{ borderRadius: radius.lg, borderWidth: 1, borderColor: t.roomId && registered && !ended ? alpha(colors.success, 0.5) : colors.border, backgroundColor: colors.surface, padding: 16 }, style]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <KeyRound size={20} color={colors.primary} />
        <Txt size={18} weight="semibold" display accessibilityRole="header">
          Room details
        </Txt>
      </View>
      {body}
    </View>
  );
}
