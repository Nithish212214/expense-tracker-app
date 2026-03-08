const ACCENT = "#00C48C";
const NAVY = "#1A1A2E";
const DANGER = "#FF4757";

export const CATEGORY_COLORS = {
  Food: "#FF6B6B",
  Travel: "#4ECDC4",
  Shopping: "#FFA07A",
  Bills: "#6C63FF",
  Others: "#95A5A6",
} as const;

export const CATEGORY_ICONS = {
  Food: "restaurant",
  Travel: "airplane",
  Shopping: "bag-handle",
  Bills: "receipt",
  Others: "ellipsis-horizontal-circle",
} as const;

export type Category = keyof typeof CATEGORY_COLORS;
export const CATEGORIES: Category[] = ["Food", "Travel", "Shopping", "Bills", "Others"];

const Colors = {
  light: {
    text: NAVY,
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    background: "#F4F6FA",
    card: "#FFFFFF",
    cardBorder: "#E8EBF0",
    tint: ACCENT,
    tabIconDefault: "#9CA3AF",
    tabIconSelected: ACCENT,
    accent: ACCENT,
    navy: NAVY,
    danger: DANGER,
    inputBackground: "#F0F2F8",
    headerBackground: "#FFFFFF",
    separator: "#E8EBF0",
    summaryGradientStart: NAVY,
    summaryGradientEnd: "#16213E",
  },
  dark: {
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    textMuted: "#6B7280",
    background: "#0D0F1A",
    card: "#1A1D2E",
    cardBorder: "#252838",
    tint: ACCENT,
    tabIconDefault: "#6B7280",
    tabIconSelected: ACCENT,
    accent: ACCENT,
    navy: "#FFFFFF",
    danger: DANGER,
    inputBackground: "#252838",
    headerBackground: "#1A1D2E",
    separator: "#252838",
    summaryGradientStart: "#0D0F1A",
    summaryGradientEnd: "#1A1D2E",
  },
};

export default Colors;
