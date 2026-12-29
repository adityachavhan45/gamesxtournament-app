import { useState } from "react";
import { Linking, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { File, Paths } from "expo-file-system";
import { Image } from "expo-image";
import { Asset, requestPermissionsAsync } from "expo-media-library";
import { Check, Copy, Download, ExternalLink } from "lucide-react-native";
import { walletApi, type WalletState } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { PaymentQr } from "@/lib/types";
import { colors, radius } from "@/theme";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

/** Opens the phone's UPI app with the payee and amount filled in. */
function upiLink(upi: { id: string; name: string }, amount: number) {
  return `upi://pay?pa=${encodeURIComponent(upi.id)}&pn=${encodeURIComponent(upi.name)}&am=${amount}.00&cu=INR&tn=${encodeURIComponent("GamesX wallet")}`;
}

/** File extension of the QR image (Cloudinary URLs end in it), so the gallery knows its type. */
function imageExt(url: string) {
  const m = /\.(png|jpe?g|webp)(?:[?#]|$)/i.exec(url);
  return m ? m[1].toLowerCase() : "jpg";
}

/**
 * Downloads the QR from Cloudinary straight into the phone's gallery (no browser), so the player can open it
 * in their UPI app. The download passes through a temporary cache file, which is deleted afterwards.
 */
async function saveToGallery(url: string) {
  const { granted } = await requestPermissionsAsync(true, ["photo"]);
  if (!granted) return "denied" as const;
  const file = await File.downloadFileAsync(url, new File(Paths.cache, `gamesx-qr-${Date.now()}.${imageExt(url)}`), { idempotent: true });
  try {
    await Asset.create(file.uri);
  } finally {
    try {
      file.delete();
    } catch {
      /* the OS clears the cache anyway */
    }
  }
  return "saved" as const;
}

/** The amounts players can add by QR, as set by the admins. */
export function QrAmounts({ qrs, onPick }: { qrs: PaymentQr[]; onPick: (qr: PaymentQr) => void }) {
  return (
    <View accessibilityLabel="Choose an amount" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {qrs.map((qr) => (
        <Button key={qr.id} variant="secondary" onPress={() => onPick(qr)}>
          {formatINR(qr.amount)}
        </Button>
      ))}
    </View>
  );
}

/** Direct UPI: pay our UPI ID (or QR), then send the UTR number. The wallet is credited after an admin has checked the payment. */
export function UpiPay({ upi, amount, qr, onSent, onBack }: { upi: { id: string; name: string }; amount: number; qr?: PaymentQr; onSent: (s: WalletState) => void; onBack: () => void }) {
  const toast = useToast();
  const [utr, setUtr] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  async function openApp() {
    try {
      await Linking.openURL(upiLink(upi, amount));
    } catch {
      toast.error("No UPI app found", "Copy the UPI ID and pay from any UPI app.");
    }
  }

  async function saveQr(image: string) {
    setSaving(true);
    try {
      const result = await saveToGallery(image);
      if (result === "saved") toast.success("QR saved to your gallery", "Open it from your UPI app's scanner to pay.");
      else toast.error("Allow photo access to save the QR", "Or take a screenshot instead.");
    } catch {
      toast.error("Couldn't save the QR", "Check your internet, or take a screenshot instead.");
    } finally {
      setSaving(false);
    }
  }

  async function copy() {
    await Clipboard.setStringAsync(upi.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function send() {
    if (!/^\d{12}$/.test(utr.trim())) return setError("Enter the 12-digit UTR number");
    setError(undefined);
    setSending(true);
    try {
      const state = await walletApi.submitUpiDeposit(qr ? { qrId: qr.id, utr: utr.trim() } : { amount, utr: utr.trim() });
      toast.success("Payment sent for checking", `${formatINR(amount)} will be added once our team confirms it.`);
      onSent(state);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't send. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16 }}>
        <Txt weight="semibold">1. Pay {formatINR(amount)}</Txt>
        {qr ? (
          <>
            <Image
              source={{ uri: qr.image }}
              contentFit="contain"
              accessibilityLabel={`Payment QR for ${formatINR(amount)}`}
              style={{ alignSelf: "center", width: "100%", maxWidth: 280, aspectRatio: 1, borderRadius: radius.md, backgroundColor: "#ffffff" }}
            />
            <Button variant="secondary" onPress={() => saveQr(qr.image)} loading={saving} icon={<Download size={16} color={colors.fg} />} fullWidth>
              Save QR
            </Button>
          </>
        ) : null}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ flex: 1 }}>
            {upi.id ? (
              <Txt weight="medium" selectable>
                {upi.id}
              </Txt>
            ) : null}
            <Txt size={12} color="muted">
              {upi.name}
            </Txt>
          </View>
          {upi.id ? (
            <Button size="sm" variant="secondary" onPress={copy} icon={copied ? <Check size={16} color={colors.success} /> : <Copy size={16} color={colors.fg} />}>
              {copied ? "Copied" : "Copy"}
            </Button>
          ) : null}
        </View>
        {upi.id ? (
          <Button onPress={openApp} icon={<ExternalLink size={16} color={colors.primaryFg} />} fullWidth>
            Open UPI app
          </Button>
        ) : null}
        <Txt size={12} color="muted">
          Pay exactly {formatINR(amount)}.{" "}
          {qr
            ? "Scan the QR from another phone, or save it and choose it from the gallery in your UPI app's scanner."
            : "If your UPI app doesn't accept it, copy the UPI ID and pay from the app yourself."}
        </Txt>
      </View>
      <View style={{ gap: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16 }}>
        <Txt weight="semibold">2. Send the UTR number</Txt>
        <Input
          label="UTR number"
          hint="12 digits, shown in your UPI app's payment details (also called UPI transaction ID or reference number)."
          keyboardType="number-pad"
          maxLength={12}
          required
          value={utr}
          onChangeText={setUtr}
          error={error}
        />
        <Button onPress={send} loading={sending} fullWidth>
          I have paid, send
        </Button>
      </View>
      <Button variant="ghost" onPress={onBack} disabled={sending} fullWidth>
        Back
      </Button>
    </View>
  );
}
