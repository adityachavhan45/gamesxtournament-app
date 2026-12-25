import { useCallback, useState } from "react";
import { walletApi, type WalletState } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { PaymentCancelledError, useCheckout } from "@/lib/razorpay";
import { useToast } from "@/components/ui/Toast";

/**
 * "Add money" with Razorpay, same flow as the website: backend order → Checkout → backend verifies and credits.
 * Close any open sheet BEFORE calling it. Resolves with the new wallet state, or null if cancelled/failed.
 */
export function useAddMoney() {
  const toast = useToast();
  const openCheckout = useCheckout();
  const [paying, setPaying] = useState(false);

  const addMoney = useCallback(
    async (amount: number): Promise<WalletState | null> => {
      setPaying(true);
      try {
        const { order, keyId, prefill } = await walletApi.createDeposit(amount);
        const paid = await openCheckout({
          key: keyId,
          order_id: order.id,
          amount: order.amount,
          currency: order.currency,
          name: "GamesX Tournaments",
          description: "Add money to wallet",
          prefill,
        });
        const state = await walletApi.verifyDeposit(paid);
        toast.success("Money added", `${formatINR(amount)} added to your wallet.`);
        return state;
      } catch (e) {
        if (!(e instanceof PaymentCancelledError)) toast.error("Payment failed", e instanceof Error ? e.message : undefined);
        return null;
      } finally {
        setPaying(false);
      }
    },
    [toast, openCheckout],
  );

  return { addMoney, paying };
}
