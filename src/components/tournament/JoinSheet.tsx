import { useRef, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PartyPopper, Plus, ShieldCheck, Wallet } from "lucide-react-native";
import { tournamentsApi, walletApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { formatINR, formatIST, teamSizeLabel } from "@/lib/format";
import { joinSchema, type JoinFormValues } from "@/lib/validation";
import type { JoinInput, Registration, Tournament } from "@/lib/types";
import { useAddMoney } from "@/hooks/useAddMoney";
import { useApi } from "@/hooks/useApi";
import { colors, radius } from "@/theme";
import { Button } from "@/components/ui/Button";
import { Fieldset, Input } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";
import { useGameLabel } from "./GameBadge";

type Step = "details" | "payment" | "success";

function JoinForm({ tournament, initial, onNext }: { tournament: Tournament; initial: JoinFormValues; onNext: (v: JoinFormValues) => void }) {
  const count = tournament.teamSize;
  const { game } = useGameLabel(tournament.game);
  const uidLabel = game?.uidLabel ?? "Game ID";
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinFormValues>({ resolver: zodResolver(joinSchema(count)), defaultValues: initial, mode: "onTouched" });

  return (
    <View style={{ gap: 16 }}>
      <Controller
        control={control}
        name="teamName"
        render={({ field }) => <Input label="Team name" required autoCorrect={false} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.teamName?.message} />}
      />
      {Array.from({ length: count }, (_, i) => (
        <Fieldset key={i} legend={i === 0 ? "Player 1 (you)" : `Player ${i + 1}`}>
          <Controller
            control={control}
            name={`players.${i}.ign` as const}
            render={({ field }) => <Input label="In-game name" required autoCorrect={false} autoCapitalize="none" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.players?.[i]?.ign?.message} />}
          />
          <Controller
            control={control}
            name={`players.${i}.uid` as const}
            render={({ field }) => (
              <Input label={uidLabel} placeholder={game?.uidPlaceholder} required autoCorrect={false} autoCapitalize="none" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.players?.[i]?.uid?.message} />
            )}
          />
        </Fieldset>
      ))}
      {errors.players?.root?.message ? (
        <Txt size={12} color="danger" accessibilityRole="alert">
          {errors.players.root.message}
        </Txt>
      ) : null}
      <Button onPress={handleSubmit(onNext)} fullWidth>
        Continue to payment
      </Button>
    </View>
  );
}

/** Confirm step: entry fee is paid from the wallet. Shows the balance and offers "Add money" when it's short. */
function PaymentStep({ tournament, entry, onPay, onBack, onTopUp, walletKey }: { tournament: Tournament; entry: JoinInput; onPay: () => Promise<void>; onBack: () => void; onTopUp: (amount: number) => void; walletKey: number }) {
  const [paying, setPaying] = useState(false);
  const free = tournament.entryFee === 0;
  const { fullName } = useGameLabel(tournament.game);
  const wallet = useApi(() => walletApi.get(), `join-wallet:${walletKey}`);
  const balance = wallet.data?.wallet.balance ?? 0;
  const limits = wallet.data?.limits;
  const shortfall = free ? 0 : Math.max(0, tournament.entryFee - balance);
  const topUp = limits ? Math.min(limits.maxDeposit, Math.max(shortfall, limits.minDeposit)) : shortfall;

  async function handlePay() {
    setPaying(true);
    try {
      await onPay();
    } finally {
      setPaying(false);
    }
  }

  const rows: [string, string][] = [
    ["Tournament", tournament.title],
    ["Game / Format", `${fullName} · ${teamSizeLabel(tournament.teamSize)}`],
    ["Team", entry.teamName],
    ["Players", entry.players.map((p) => p.ign).join(", ")],
  ];

  return (
    <View style={{ gap: 16 }}>
      <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface2 }}>
        {rows.map(([k, v], i) => (
          <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", gap: 16, paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
            <Txt size={14} color="muted">
              {k}
            </Txt>
            <Txt size={14} weight="medium" style={{ flexShrink: 1, textAlign: "right" }}>
              {v}
            </Txt>
          </View>
        ))}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Txt weight="semibold">Entry fee</Txt>
          <Txt size={20} weight="semibold" display color="primary">
            {free ? "FREE" : formatINR(tournament.entryFee)}
          </Txt>
        </View>
      </View>

      {!free ? (
        <View style={{ gap: 8, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16 }}>
          {wallet.initialLoading ? (
            <Skeleton height={40} />
          ) : wallet.error && !wallet.data ? (
            <Txt size={14} color="danger" accessibilityRole="alert">
              {wallet.error.message}
            </Txt>
          ) : (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Wallet size={16} color={colors.muted} />
                  <Txt size={14} color="muted">
                    Wallet balance
                  </Txt>
                </View>
                <Txt weight="semibold" tabular>
                  {formatINR(balance)}
                </Txt>
              </View>
              {shortfall > 0 ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <Txt size={14} color="warning">
                    You need {formatINR(shortfall)} more.
                  </Txt>
                  <Button size="sm" icon={<Plus size={16} color={colors.primaryFg} />} disabled={!limits?.paymentsEnabled} onPress={() => onTopUp(topUp)}>
                    {`Add ${formatINR(topUp)}`}
                  </Button>
                </View>
              ) : (
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Txt size={14} color="muted">
                    Balance after joining
                  </Txt>
                  <Txt size={14} color="muted" tabular>
                    {formatINR(balance - tournament.entryFee)}
                  </Txt>
                </View>
              )}
              {shortfall > 0 && limits && !limits.paymentsEnabled ? (
                <Txt size={12} color="muted">
                  Adding money is not available right now.
                </Txt>
              ) : null}
            </>
          )}
        </View>
      ) : null}

      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <ShieldCheck size={16} color={colors.success} />
        <Txt size={12} color="muted" style={{ flex: 1 }}>
          Entry fee for a skill-based tournament, paid from your wallet. Refunded to your wallet if the tournament is cancelled.
        </Txt>
      </View>
      <View style={{ gap: 8 }}>
        <Button onPress={handlePay} loading={paying} disabled={!free && (wallet.initialLoading || shortfall > 0)} icon={<Wallet size={16} color={colors.primaryFg} />} fullWidth>
          {free ? "Confirm free entry" : `Pay ${formatINR(tournament.entryFee)} from wallet`}
        </Button>
        <Button variant="ghost" onPress={onBack} disabled={paying} fullWidth>
          Back
        </Button>
      </View>
    </View>
  );
}

/** Join flow: team details → confirm & pay from wallet → done (same steps as the website's JoinModal). */
export function JoinSheet({ open, onClose, tournament, onJoined }: { open: boolean; onClose: () => void; tournament: Tournament; onJoined: (reg: Registration) => void }) {
  const { user } = useAuth();
  const toast = useToast();
  const [step, setStep] = useState<Step>("details");
  const [entry, setEntry] = useState<JoinInput | null>(null);
  // The sheet is hidden while Razorpay is open, then comes back on the payment step.
  const [toppingUp, setToppingUp] = useState(false);
  const toppingUpRef = useRef(false);
  const [walletKey, setWalletKey] = useState(0);
  const { addMoney } = useAddMoney();

  const count = tournament.teamSize;
  const uid = user?.gameIds[tournament.game];
  const initial: JoinFormValues = entry ?? {
    teamName: count === 1 ? (user?.name.split(" ")[0] ?? "") : "",
    players: Array.from({ length: count }, (_, i) => ({ ign: i === 0 ? (user?.ign ?? "") : "", uid: i === 0 ? (uid ?? "") : "" })),
  };

  function close() {
    if (toppingUpRef.current) return;
    onClose();
    setTimeout(() => {
      setStep("details");
      setEntry(null);
    }, 300);
  }

  async function topUp(amount: number) {
    toppingUpRef.current = true;
    setToppingUp(true);
    await addMoney(amount);
    toppingUpRef.current = false;
    setToppingUp(false);
    setWalletKey((k) => k + 1);
  }

  async function pay() {
    if (!entry) return;
    try {
      const { registration } = await tournamentsApi.join(tournament.id, entry);
      onJoined(registration);
      setStep("success");
      toast.success("You're in!", `${entry.teamName} is registered for ${tournament.title}.`);
    } catch (e) {
      toast.error("Couldn't complete registration", e instanceof Error ? e.message : undefined);
    }
  }

  const titles: Record<Step, string> = { details: "Join tournament", payment: "Confirm & pay", success: "Registration confirmed" };

  return (
    <Sheet open={open && !toppingUp} onClose={close} title={titles[step]} description={step !== "success" ? tournament.title : undefined}>
      {step === "details" ? (
        <JoinForm
          tournament={tournament}
          initial={initial}
          onNext={(v) => {
            setEntry(v);
            setStep("payment");
          }}
        />
      ) : null}
      {step === "payment" && entry ? <PaymentStep tournament={tournament} entry={entry} onPay={pay} onBack={() => setStep("details")} onTopUp={topUp} walletKey={walletKey} /> : null}
      {step === "success" ? (
        <View style={{ alignItems: "center", gap: 12, paddingVertical: 16 }}>
          <PartyPopper size={48} color={colors.success} />
          <Txt size={24} weight="semibold" display center>
            See you in the lobby!
          </Txt>
          <Txt size={14} color="muted" center>
            Room ID and password unlock 15 minutes before the start ({formatIST(tournament.startTime)}) on this page and in My Matches.
          </Txt>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Button
              variant="outline"
              onPress={() => {
                close();
                router.push("/dashboard");
              }}
            >
              My matches
            </Button>
            <Button onPress={close}>Done</Button>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}
