import type { HTMLAttributes } from "react";
import styles from "./card.module.css";

export type CardTone = "red" | "blush" | "ink" | "white";
export type CardSpan = 4 | 5 | 6 | 7 | 8 | 12;

export function Card({
  tone = "white",
  span,
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & { tone?: CardTone; span?: CardSpan }) {
  return (
    <section
      {...rest}
      className={[
        styles.card,
        styles[tone],
        span ? styles[`span${span}`] : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
