import type { Dimensions } from "@/lib/app-api/reports.types";

const DIMENSION_KEYS: readonly (keyof Dimensions)[] = [
  "impact",
  "clarity",
  "relevance",
  "completeness",
];

function isDimensionKey(value: string): value is keyof Dimensions {
  return (DIMENSION_KEYS as readonly string[]).includes(value);
}

export function dimensionLabel(
  raw: string,
  t: (key: string) => string,
): string {
  const key = raw.trim().toLowerCase();
  return isDimensionKey(key) ? t(`app.reports.${key}`) : raw;
}
