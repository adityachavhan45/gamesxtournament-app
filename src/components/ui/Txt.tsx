import { Text, type TextProps, type TextStyle } from "react-native";
import { colors, fonts, type ColorName } from "@/theme";

type Weight = "regular" | "medium" | "semibold" | "bold";

export interface TxtProps extends TextProps {
  /** Font size in px (default 15). */
  size?: number;
  weight?: Weight;
  /** Inter Tight headings, like the website's `font-display`. */
  display?: boolean;
  color?: ColorName | (string & {});
  /** Equal-width digits (`tabular-nums`). */
  tabular?: boolean;
  center?: boolean;
  lineHeight?: number;
}

const FONT: Record<Weight, string> = { regular: fonts.regular, medium: fonts.medium, semibold: fonts.semibold, bold: fonts.bold };

/** The only text component: Inter by default, colours from the theme. */
export function Txt({ size = 15, weight = "regular", display, color = "fg", tabular, center, lineHeight, style, ...rest }: TxtProps) {
  const base: TextStyle = {
    fontFamily: display ? (weight === "bold" ? fonts.displayBold : fonts.display) : FONT[weight],
    fontSize: size,
    lineHeight: lineHeight ?? Math.round(size * (display ? 1.25 : 1.45)),
    color: (colors as Record<string, string>)[color] ?? color,
    letterSpacing: display ? -0.3 : 0,
    fontVariant: tabular ? ["tabular-nums"] : undefined,
    textAlign: center ? "center" : undefined,
  };
  return <Text {...rest} style={[base, style]} />;
}
