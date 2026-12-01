import type { HTMLAttributes } from "react";
import styles from "./tag.module.css";

export type TagVariant = "ink" | "white" | "punk" | "red" | "points";

export function Tag({
  variant = "ink",
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { variant?: TagVariant }) {
  return (
    <span
      {...rest}
      className={[styles.tag, styles[variant], className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
