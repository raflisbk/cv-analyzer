import type { CSSProperties } from "react";

export function reportCols(columns: string): CSSProperties {
  return { "--cols": columns } as CSSProperties;
}
