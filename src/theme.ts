/** Same palette as the website (gamesxtournaments/app/globals.css): near-black base, one orange brand colour. */
export const colors = {
  bg: "#09090b",
  surface: "#111113",
  surface2: "#1a1a1d",
  border: "#26262b",
  fg: "#f4f4f5",
  muted: "#a1a1aa",
  primary: "#f97316",
  primaryFg: "#140a02",
  accent: "#60a5fa",
  success: "#22c55e",
  danger: "#ef4444",
  warning: "#f59e0b",
  gold: "#eab308",
  silver: "#a8b0bd",
  bronze: "#c2773a",
} as const;

export type ColorName = keyof typeof colors;

/** `#rrggbb` + opacity → rgba(), like Tailwind's `bg-primary/10`. */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Inter for text, Inter Tight for headings (as on the website). Loaded in app/_layout.tsx. */
export const fonts = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  display: "InterTight_600SemiBold",
  displayBold: "InterTight_700Bold",
} as const;

export const radius = { sm: 6, md: 8, lg: 12, xl: 16, xxl: 20, full: 999 } as const;
