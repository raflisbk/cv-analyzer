import Image from "next/image";
import type { KeyboardEvent } from "react";
import type { WorkspaceTab } from "../workspace-panel";
import styles from "./sidebar.module.css";

export function SidebarTab({
  value,
  icon,
  label,
  name,
  count,
  countLabel,
  selected,
  onSelect,
  onKeyDown,
}: {
  value: WorkspaceTab;
  icon: string;
  label: string;
  name: string;
  count: number;
  countLabel: string;
  selected: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      id={`tab-${value}`}
      className={styles.tab}
      type="button"
      role="tab"
      aria-controls={`pane-${value}`}
      aria-selected={selected}
      aria-label={count ? `${name}, ${countLabel}` : name}
      title={name}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
    >
      <Image src={icon} alt="" width={38} height={38} unoptimized />
      {label}
      {count > 0 && (
        <span className={styles.badge} aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
