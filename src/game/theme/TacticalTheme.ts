import type Phaser from "phaser";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "./VisualTheme";

export const TacticalColors = {
  carbon: VisualColors.background,
  carbonSoft: VisualColors.backgroundSoft,
  military: VisualColors.deepBlue,
  militaryLight: VisualColors.panelLight,
  radar: VisualColors.cyan,
  olive: VisualColors.yellow,
  steel: VisualColors.panel,
  steelLight: VisualColors.muted,
  warning: VisualColors.yellow,
  explosion: VisualColors.orange,
  danger: VisualColors.danger,
  technical: VisualColors.white,
  muted: VisualColors.muted,
  cyan: VisualColors.cyan,
  seaDark: VisualColors.sea,
  seaLight: VisualColors.seaLight,
} as const;

export const TacticalHex = {
  carbon: VisualHex.background,
  carbonSoft: VisualHex.backgroundSoft,
  military: VisualHex.deepBlue,
  militaryLight: VisualHex.panelLight,
  radar: VisualHex.cyan,
  olive: VisualHex.yellow,
  steel: VisualHex.panel,
  steelLight: VisualHex.muted,
  warning: VisualHex.yellow,
  explosion: VisualHex.orange,
  danger: VisualHex.danger,
  technical: VisualHex.white,
  muted: VisualHex.muted,
  cyan: VisualHex.cyan,
} as const;

export const TacticalFonts = {
  display: VisualFonts.display,
  body: VisualFonts.body,
  mono: VisualFonts.data,
} as const;

export const TacticalText = {
  overline: {
    color: TacticalHex.cyan,
    fontFamily: TacticalFonts.body,
    fontSize: "12px",
    fontStyle: "bold",
  },
  heading: {
    color: TacticalHex.technical,
    fontFamily: TacticalFonts.display,
    fontSize: "34px",
  },
  body: {
    color: TacticalHex.muted,
    fontFamily: TacticalFonts.body,
    fontSize: "16px",
  },
  data: {
    color: TacticalHex.cyan,
    fontFamily: TacticalFonts.mono,
    fontSize: "14px",
  },
} satisfies Record<string, Phaser.Types.GameObjects.Text.TextStyle>;

export function colorToHex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
