export const FONT_SIZES = [10, 11, 12, 14, 15, 16, 18, 20, 24, 28];
export const BASE_FONT_SIZE = 15;

export function parseFontSize(value: unknown): number {
  const size = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(size) && size > 0 ? size : BASE_FONT_SIZE;
}

export function stepFontSize(current: number, direction: 1 | -1): number {
  if (direction > 0) {
    return FONT_SIZES.find((size) => size > current) ?? current;
  }
  return [...FONT_SIZES].reverse().find((size) => size < current) ?? current;
}

export const FONT_FAMILIES = [
  { label: "Inter", value: "" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: '"Times New Roman", serif' },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Courier New", value: '"Courier New", monospace' },
];
