import { useState } from "react";
import { View } from "react-native";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowDownLeft, ArrowUpRight, Banknote, CreditCard, Plus, Receipt, ShieldCheck, Wallet as WalletIcon } from "lucide-react-native";
import { userApi, walletApi, type WalletState } from "@/lib/api";
import { formatINR, formatIST } from "@/lib/format";
import type { WalletLimits, Withdrawal, WithdrawalInput } from "@/lib/types";
import { useAddMoney } from "@/hooks/useAddMoney";
import { useApi } from "@/hooks/useApi";
import { alpha, colors, radius } from "@/theme";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { Txt } from "@/components/ui/Txt";

/* ---------------- Transactions ---------------- */

export function TransactionsList({ refreshKey = 0 }: { refreshKey?: number }) {
  const { data, initialLoading } = useApi(() => userApi.transactions(), `tx:${refreshKey}`);
  if (initialLoading) return <SkeletonList count={4} height={60} gap={8} />;
  if (!data?.length) return <EmptyState icon={<Receipt size={24} color={colors.muted} />} title="No transactions yet" description="Money added, entry fees, prizes, refunds and withdrawals will show up here." />;
  return (
    <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
      {data.map((tx, i) => {
        const credit = tx.amount > 0;
        return (
          <View key={tx.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: credit ? alpha(colors.success, 0.15) : colors.surface2 }}>
              {credit ? <ArrowDownLeft size={16} color={colors.success} /> : <ArrowUpRight size={16} color={colors.muted} />}
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={14} weight="medium" numberOfLines={1}>
                {tx.description}
              </Txt>
              <Txt size={12} color="muted">
                {formatIST(tx.createdAt)}
              </Txt>
            </View>
            <View style={{ alignItems: "flex-end", gap: 2 }}>
              <Txt weight="semibold" tabular color={credit ? "success" : "fg"}>
                {credit ? "+" : tx.amount < 0 ? "−" : ""}
                {formatINR(Math.abs(tx.amount))}
              </Txt>
              {tx.status !== "success" ? <Badge tone={tx.status === "pending" ? "warning" : "danger"}>{tx.status}</Badge> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/* ---------------- Add money ---------------- */

const QUICK = [50, 100, 200, 500, 1000];

function amountSchema(limits: WalletLimits) {
  return z.object({
    amount: z.coerce
      .number({ message: "Enter an amount" })
      .int("Whole rupees only")
      .min(limits.minDeposit, `Minimum is ${formatINR(limits.minDeposit)}`)
      .max(limits.maxDeposit, `Maximum is ${formatINR(limits.maxDeposit)}`),
  });
}

function AddMoneyForm({ limits, onPay, onClose }: { limits: WalletLimits; onPay: (amount: number) => void; onClose: () => void }) {
  const schema = amountSchema(limits);
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { amount: 100 } });

  if (!limits.paymentsEnabled)
    return (
      <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: alpha(colors.warning, 0.4), backgroundColor: alpha(colors.warning, 0.1), paddingHorizontal: 12, paddingVertical: 10 }}>
        <Txt size={14} color="warning">
          Adding money is not available right now. Please try again later.
        </Txt>
      </View>
    );

  return (
    <View style={{ gap: 16 }}>
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <Input label="Amount" leading="₹" keyboardType="number-pad" required value={field.value === undefined || field.value === null ? "" : String(field.value)} onChangeText={field.onChange} onBlur={field.onBlur} error={errors.amount?.message} />
        )}
      />
      <View accessibilityLabel="Quick amounts" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {QUICK.filter((a) => a >= limits.minDeposit && a <= limits.maxDeposit).map((a) => (
          <Button key={a} size="sm" variant="secondary" onPress={() => setValue("amount", a, { shouldValidate: true })}>
            {formatINR(a)}
          </Button>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <ShieldCheck size={16} color={colors.success} />
        <Txt size={12} color="muted" style={{ flex: 1 }}>
          Secure payment by Razorpay (UPI, cards, net banking, wallets). Money is added to your wallet as soon as the payment succeeds.
        </Txt>
      </View>
      <View style={{ gap: 8 }}>
        <Button onPress={handleSubmit(({ amount }) => onPay(amount))} icon={<CreditCard size={16} color={colors.primaryFg} />} fullWidth>
          Pay with Razorpay
        </Button>
        <Button variant="ghost" onPress={onClose} fullWidth>
          Cancel
        </Button>
      </View>
    </View>
  );
}

/* ---------------- Withdraw ---------------- */

function withdrawSchema(min: number, available: number) {
  return z
    .object({
      amount: z.coerce
        .number({ message: "Enter an amount" })
        .int("Whole rupees only")
        .min(min, `Minimum withdrawal is ${formatINR(min)}`)
        .max(available, `You can withdraw at most ${formatINR(available)}`),
      method: z.enum(["upi", "bank"]),
      upiId: z.string().trim(),
      accountName: z.string().trim(),
      accountNumber: z.string().trim(),
      ifsc: z.string().trim().toUpperCase(),
    })
    .superRefine((v, ctx) => {
      if (v.method === "upi") {
        if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(v.upiId)) ctx.addIssue({ code: "custom", path: ["upiId"], message: "Enter a valid UPI ID (like name@bank)" });
        return;
      }
      if (v.accountName.length < 2) ctx.addIssue({ code: "custom", path: ["accountName"], message: "Enter the account holder's name" });
      if (!/^\d{9,18}$/.test(v.accountNumber)) ctx.addIssue({ code: "custom", path: ["accountNumber"], message: "Account number must be 9–18 digits" });
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.ifsc)) ctx.addIssue({ code: "custom", path: ["ifsc"], message: "Enter a valid IFSC code" });
    });
}

function WithdrawForm({ limits, available, onRequested, onClose }: { limits: WalletLimits; available: number; onRequested: (s: WalletState) => void; onClose: () => void }) {
  const toast = useToast();
  const schema = withdrawSchema(limits.minWithdrawal, available);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { amount: available, method: "upi", upiId: "", accountName: "", accountNumber: "", ifsc: "" },
  });
  const method = useWatch({ control, name: "method" });

  async function onSubmit(v: z.output<typeof schema>) {
    const input: WithdrawalInput =
      v.method === "upi" ? { amount: v.amount, method: "upi", upiId: v.upiId } : { amount: v.amount, method: "bank", accountName: v.accountName, accountNumber: v.accountNumber, ifsc: v.ifsc };
    try {
      const state = await walletApi.requestWithdrawal(input);
      toast.success("Withdrawal requested", `${formatINR(v.amount)} will be sent after review.`);
      onRequested(state);
      onClose();
    } catch (e) {
      setError("amount", { message: e instanceof Error ? e.message : "Request failed" });
    }
  }

  if (available < limits.minWithdrawal)
    return (
      <Txt size={14} color="muted">
        You need at least {formatINR(limits.minWithdrawal)} available to withdraw. Available now: {formatINR(available)}.
      </Txt>
    );

  const text = (name: "upiId" | "accountName" | "accountNumber" | "ifsc", label: string, extra: Partial<React.ComponentProps<typeof Input>> = {}) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => <Input label={label} required autoCorrect={false} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={errors[name]?.message} {...extra} />}
    />
  );

  return (
    <View style={{ gap: 16 }}>
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <Input
            label="Amount"
            leading="₹"
            keyboardType="number-pad"
            required
            hint={`Available: ${formatINR(available)}`}
            value={field.value === undefined || field.value === null ? "" : String(field.value)}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.amount?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="method"
        render={({ field }) => (
          <Select
            label="Send to"
            required
            value={field.value}
            onChange={field.onChange}
            options={[
              { value: "upi", label: "UPI ID" },
              { value: "bank", label: "Bank account" },
            ]}
          />
        )}
      />
      {method === "upi" ? (
        text("upiId", "UPI ID", { placeholder: "name@bank", autoCapitalize: "none", keyboardType: "email-address" })
      ) : (
        <>
          {text("accountName", "Account holder name", { autoComplete: "name" })}
          {text("accountNumber", "Account number", { keyboardType: "number-pad" })}
          {text("ifsc", "IFSC", { autoCapitalize: "characters" })}
        </>
      )}
      <Txt size={12} color="muted">
        Requests are reviewed by our team. The amount leaves your wallet once the transfer is completed.
      </Txt>
      <View style={{ gap: 8 }}>
        <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} icon={<Banknote size={16} color={colors.primaryFg} />} fullWidth>
          Request withdrawal
        </Button>
        <Button variant="ghost" onPress={onClose} disabled={isSubmitting} fullWidth>
          Cancel
        </Button>
      </View>
    </View>
  );
}

/* ---------------- Wallet card ---------------- */

const STATUS_TONE = { pending: "warning", completed: "success", rejected: "danger" } as const;

function WithdrawalRow({ w, onCancel, first }: { w: Withdrawal; onCancel: (id: string) => void; first: boolean }) {
  const to = w.method === "upi" ? w.upiId : `A/c ••${w.accountNumber?.slice(-4)} · ${w.ifsc}`;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderTopColor: colors.border }}>
      <View style={{ flexShrink: 1 }}>
        <Txt size={14} weight="medium">
          {formatINR(w.amount)} <Txt size={14} color="muted">→ {to}</Txt>
        </Txt>
        <Txt size={12} color="muted">
          {formatIST(w.createdAt)}
          {w.adminNote ? ` · ${w.adminNote}` : ""}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Badge tone={STATUS_TONE[w.status]}>{w.status}</Badge>
        {w.status === "pending" ? (
          <Button size="sm" variant="ghost" onPress={() => onCancel(w.id)}>
            Cancel
          </Button>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Player wallet: balance, Add money (Razorpay), Withdraw, withdrawal requests and (optionally) history.
 * Used on My Matches (history lives in its Transactions tab there) and on Profile.
 */
export function WalletCard({ showHistory = true, refreshKey = 0, onChange }: { showHistory?: boolean; refreshKey?: number; onChange?: () => void }) {
  const toast = useToast();
  const { data, initialLoading, setData, error } = useApi(() => walletApi.get(), `wallet:${refreshKey}`);
  const [sheet, setSheet] = useState<"add" | "withdraw" | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const { addMoney, paying } = useAddMoney();

  function update(state: WalletState) {
    setData(() => state);
    setHistoryKey((k) => k + 1);
    onChange?.();
  }

  async function pay(amount: number) {
    setSheet(null); // close the sheet first so Razorpay's window is on top
    const state = await addMoney(amount);
    if (state) update(state);
  }

  async function cancel(id: string) {
    try {
      update(await walletApi.cancelWithdrawal(id));
      toast.success("Withdrawal request cancelled");
    } catch (e) {
      toast.error("Couldn't cancel", e instanceof Error ? e.message : undefined);
    }
  }

  const w = data?.wallet;
  return (
    <>
      <Card>
        <CardHeader title="Wallet" icon={<WalletIcon size={20} color={colors.primary} />} />
        <CardBody style={{ gap: 20 }}>
          {initialLoading ? (
            <Skeleton height={96} />
          ) : !w || !data ? (
            <Txt size={14} color="danger" accessibilityRole="alert">
              {error?.message ?? "Couldn't load your wallet."}
            </Txt>
          ) : (
            <>
              <View style={{ gap: 14 }}>
                <View>
                  <Txt size={14} color="muted">
                    Balance
                  </Txt>
                  <Txt size={36} weight="semibold" display tabular lineHeight={44}>
                    {formatINR(w.balance)}
                  </Txt>
                  {w.pendingWithdrawal > 0 ? (
                    <Txt size={12} color="muted" style={{ marginTop: 4 }}>
                      {formatINR(w.pendingWithdrawal)} in pending withdrawal · {formatINR(w.available)} available
                    </Txt>
                  ) : null}
                </View>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Button icon={<Plus size={16} color={colors.primaryFg} />} loading={paying} onPress={() => setSheet("add")} style={{ flex: 1 }}>
                    Add money
                  </Button>
                  <Button variant="outline" icon={<Banknote size={16} color={colors.fg} />} onPress={() => setSheet("withdraw")} style={{ flex: 1 }}>
                    Withdraw
                  </Button>
                </View>
              </View>

              {w.withdrawals.length > 0 ? (
                <View>
                  <Txt size={14} weight="semibold" style={{ marginBottom: 8 }}>
                    Withdrawal requests
                  </Txt>
                  <View style={{ overflow: "hidden", borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border }}>
                    {w.withdrawals.slice(0, 5).map((x, i) => (
                      <WithdrawalRow key={x.id} w={x} onCancel={cancel} first={i === 0} />
                    ))}
                  </View>
                </View>
              ) : null}

              {showHistory ? (
                <View>
                  <Txt size={14} weight="semibold" style={{ marginBottom: 8 }}>
                    Wallet history
                  </Txt>
                  <TransactionsList refreshKey={historyKey + refreshKey} />
                </View>
              ) : null}
            </>
          )}
        </CardBody>
      </Card>
      {data ? (
        <>
          <Sheet open={sheet === "add"} onClose={() => setSheet(null)} title="Add money" description={`Between ${formatINR(data.limits.minDeposit)} and ${formatINR(data.limits.maxDeposit)}.`}>
            {sheet === "add" ? <AddMoneyForm limits={data.limits} onPay={pay} onClose={() => setSheet(null)} /> : null}
          </Sheet>
          <Sheet open={sheet === "withdraw"} onClose={() => setSheet(null)} title="Withdraw money" description={`Minimum ${formatINR(data.limits.minWithdrawal)}.`}>
            {sheet === "withdraw" ? <WithdrawForm limits={data.limits} available={data.wallet.available} onRequested={update} onClose={() => setSheet(null)} /> : null}
          </Sheet>
        </>
      ) : null}
    </>
  );
}
