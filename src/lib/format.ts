import type { GamePlatform } from "./types";

/**
 * Same output as the website's lib/format.ts. Written without Intl so it looks identical on every phone
 * (Hermes' Intl support differs between Android and iOS).
 */

/** 1234567 → "12,34,567" (Indian grouping). */
export function formatNumber(n: number): string {
  const sign = n < 0 ? "-" : "";
  const s = String(Math.round(Math.abs(n)));
  if (s.length <= 3) return sign + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}${rest},${last3}`;
}

export function formatINR(amount: number): string {
  return `₹${formatNumber(amount)}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST_OFFSET_MS = 330 * 60_000;

/** A Date whose UTC fields hold the IST wall-clock time. */
function ist(iso: string | number): Date {
  return new Date(new Date(iso).getTime() + IST_OFFSET_MS);
}

function clock(d: Date, withSeconds = false): string {
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, "0");
  const s = withSeconds ? `:${String(d.getUTCSeconds()).padStart(2, "0")}` : "";
  return `${h % 12 || 12}:${m}${s} ${h < 12 ? "am" : "pm"}`;
}

/** "25 Dec, 7:30 pm IST" */
export function formatIST(iso: string): string {
  const d = ist(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${clock(d)} IST`;
}

/** "25 Dec 2026" */
export function formatDateIST(iso: string): string {
  const d = ist(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "7:30:05 pm" (IST) */
export function formatTimeIST(ms: number): string {
  return clock(ist(ms), true);
}

export function teamSizeLabel(n: number): string {
  return ({ 1: "Solo", 2: "Duo", 3: "Trio", 4: "Squad" } as Record<number, string>)[n] ?? `${n}v${n}`;
}

export const PLATFORM_LABEL: Record<GamePlatform, string> = {
  mobile: "Mobile",
  pc: "PC",
  console: "Console",
  cross_platform: "Cross-platform",
};

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
