import type Phaser from "phaser";

export const VisualColors = {
  background: 0xf7fafc,
  backgroundSoft: 0xffffff,
  deepBlue: 0x2563eb,
  panel: 0xffffff,
  panelLight: 0xe2e8f0,
  cyan: 0x06b6d4,
  yellow: 0xf59e0b,
  orange: 0xf97316,
  danger: 0xef4444,
  white: 0xffffff,
  text: 0x1e293b,
  muted: 0x64748b,
  green: 0x22c55e,
  sea: 0x1d8ed1,
  seaLight: 0x67c8ed,
  sky: 0xdff4ff,
  skySoft: 0xeffaff,
  shadow: 0x0f172a,
} as const;

export const VisualHex = {
  background: "#F7FAFC",
  backgroundSoft: "#FFFFFF",
  deepBlue: "#2563EB",
  panel: "#FFFFFF",
  panelLight: "#E2E8F0",
  cyan: "#06B6D4",
  yellow: "#F59E0B",
  orange: "#F97316",
  danger: "#EF4444",
  white: "#1E293B",
  surface: "#FFFFFF",
  muted: "#64748B",
  green: "#22C55E",
  sky: "#DFF4FF",
} as const;

export const VisualFonts = {
  display: "Inter, system-ui, Segoe UI, Arial, sans-serif",
  body: "Inter, system-ui, Segoe UI, Arial, sans-serif",
  data: "Inter, system-ui, Segoe UI, Arial, sans-serif",
} as const;

export const VisualText = {
  title: {
    color: VisualHex.white,
    fontFamily: VisualFonts.display,
    fontSize: "38px",
    fontStyle: "bold",
  },
  heading: {
    color: VisualHex.white,
    fontFamily: VisualFonts.display,
    fontSize: "24px",
    fontStyle: "bold",
  },
  body: {
    color: VisualHex.muted,
    fontFamily: VisualFonts.body,
    fontSize: "16px",
  },
  data: {
    color: VisualHex.cyan,
    fontFamily: VisualFonts.data,
    fontSize: "14px",
  },
} satisfies Record<string, Phaser.Types.GameObjects.Text.TextStyle>;

export function visualColorToHex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}
