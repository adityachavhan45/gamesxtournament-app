import { useState } from "react";
import { Linking, Pressable, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import Svg, { Path } from "react-native-svg";
import { Check, Link2, MessageCircle, Send, Share2 } from "lucide-react-native";
import { colors, radius } from "@/theme";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

function XIcon() {
  return (
    <Svg viewBox="0 0 24 24" width={16} height={16} fill={colors.muted}>
      <Path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.8 2.3h7l4.8 6.4 5.6-6.4Zm-1.2 17.9h1.9L7.1 4.2H5.1l11.9 16Z" />
    </Svg>
  );
}

/** Same share targets as the website, plus the phone's own share sheet. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "Share on WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: <MessageCircle size={16} color={colors.muted} /> },
    { label: "Share on X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, icon: <XIcon /> },
    { label: "Share on Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, icon: <Send size={16} color={colors.muted} /> },
  ];
  const btn = { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: radius.md, borderWidth: 1, borderColor: colors.border } as const;

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <Txt size={14} color="muted">
        Share:
      </Txt>
      {links.map((l) => (
        <Pressable key={l.label} accessibilityRole="link" accessibilityLabel={l.label} onPress={() => Linking.openURL(l.href)} style={btn}>
          {l.icon}
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copied ? "Link copied" : "Copy link"}
        onPress={async () => {
          await Clipboard.setStringAsync(url);
          setCopied(true);
          toast.success("Link copied");
          setTimeout(() => setCopied(false), 2000);
        }}
        style={btn}
      >
        {copied ? <Check size={16} color={colors.success} /> : <Link2 size={16} color={colors.muted} />}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="More share options" onPress={() => Share.share({ message: `${title} ${url}` })} style={btn}>
        <Share2 size={16} color={colors.muted} />
      </Pressable>
    </View>
  );
}
