import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import styles from "./pill.module.css";

export type PillVariant = "white" | "ink" | "punk";
export type PillSize = "md" | "sm";

interface PillLook {
  variant?: PillVariant;
  size?: PillSize;
  round?: boolean;
  children?: ReactNode;
}

type PillButtonProps = PillLook &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type PillLinkProps = PillLook &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
export type PillProps = PillButtonProps | PillLinkProps;

export function pillClass({
  variant = "white",
  size = "md",
  round = false,
}: PillLook) {
  return [
    styles.pill,
    styles[variant],
    size === "sm" ? styles.sm : "",
    round ? styles.round : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Pill(props: PillProps) {
  const { variant, size, round, className, ...rest } = props;
  const classes = [pillClass({ variant, size, round }), className]
    .filter(Boolean)
    .join(" ");
  if (rest.href !== undefined) {
    return <a {...(rest as PillLinkProps)} className={classes} />;
  }
  return (
    <button type="button" {...(rest as PillButtonProps)} className={classes} />
  );
}
