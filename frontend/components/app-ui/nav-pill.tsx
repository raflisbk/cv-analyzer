import type { HTMLAttributes, ReactNode } from "react";
import styles from "./nav-pill.module.css";

export interface NavPillItem {
  id: string;
  label: ReactNode;
  value?: ReactNode;
  attention?: boolean;
}

interface NavPillProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  items: NavPillItem[];
  active: string;
  onSelect: (id: string) => void;
  label: string;
  orientation?: "horizontal" | "vertical";
  size?: "md" | "sm";
  indicator?: "pressed" | "current";
}

export function NavPill({
  items,
  active,
  onSelect,
  label,
  orientation = "horizontal",
  size = "md",
  indicator = "pressed",
  className,
  ...rest
}: NavPillProps) {
  const classes = [
    styles.nav,
    orientation === "vertical" ? styles.vertical : "",
    size === "sm" ? styles.sm : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <nav {...rest} className={classes} aria-label={label}>
      {items.map((item) => {
        const on = item.id === active;
        const state =
          indicator === "current"
            ? { "aria-current": on }
            : { "aria-pressed": on };
        return (
          <button
            key={item.id}
            type="button"
            className={styles.item}
            onClick={() => onSelect(item.id)}
            {...state}
          >
            <span>{item.label}</span>{" "}
            {item.value !== undefined && (
              <span
                className={`${styles.value} ${item.attention ? styles.attention : ""}`}
              >
                {item.value}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
