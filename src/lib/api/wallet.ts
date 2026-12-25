import { api, seg } from "./http";
import type { WalletLimits, WalletSummary, WithdrawalInput } from "../types";

/** Player wallet on the backend (same wallet as the website). Amounts are whole rupees. */
export interface WalletState {
  wallet: WalletSummary;
  limits: WalletLimits;
}

export interface DepositOrder {
  order: { id: string; amount: number; currency: string };
  keyId: string;
  prefill: { name: string; email: string; contact: string };
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function get(): Promise<WalletState> {
  return api<WalletState>("/wallet");
}

/** Step 1 of "Add money": creates a Razorpay order on the backend. */
export async function createDeposit(amount: number): Promise<DepositOrder> {
  return api<DepositOrder>("/wallet/deposit/order", { method: "POST", json: { amount } });
}

/** Step 3: the backend checks Razorpay's signature and credits the wallet. */
export async function verifyDeposit(paid: RazorpaySuccess): Promise<WalletState> {
  return api<WalletState>("/wallet/deposit/verify", { method: "POST", json: paid });
}

export async function requestWithdrawal(input: WithdrawalInput): Promise<WalletState> {
  return api<WalletState>("/wallet/withdrawals", { method: "POST", json: input });
}

export async function cancelWithdrawal(id: string): Promise<WalletState> {
  return api<WalletState>(`/wallet/withdrawals/${seg(id)}/cancel`, { method: "POST" });
}
