import { api, seg } from "./http";
import type { WalletLimits, WalletSummary, WithdrawalInput } from "../types";

/** The player's mobile app wallet, separate from their website wallet. Amounts are whole rupees. */
export interface WalletState {
  wallet: WalletSummary;
  limits: WalletLimits;
}

export async function get(): Promise<WalletState> {
  return api<WalletState>("/app/wallet");
}

/** QR or direct UPI payment: credited after an admin has checked the UTR number. */
export async function submitUpiDeposit(input: { amount: number; utr: string } | { qrId: string; utr: string }): Promise<WalletState> {
  return api<WalletState>("/app/wallet/deposit/upi", { method: "POST", json: input });
}

export async function requestWithdrawal(input: WithdrawalInput): Promise<WalletState> {
  return api<WalletState>("/app/wallet/withdrawals", { method: "POST", json: input });
}

export async function cancelWithdrawal(id: string): Promise<WalletState> {
  return api<WalletState>(`/app/wallet/withdrawals/${seg(id)}/cancel`, { method: "POST" });
}
