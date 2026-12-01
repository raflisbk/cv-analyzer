import type { LucideIcon } from "lucide-react";
import tb from "./toolbar.module.css";

function shortcutLabel(shortcut: string): string {
  return shortcut.replace("Control", "Ctrl");
}

export function ToolButton({
  label,
  icon: Icon,
  shortcut,
  pressed,
  disabled,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  shortcut?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={tb.tool}
      aria-label={label}
      title={shortcut ? `${label} (${shortcutLabel(shortcut)})` : label}
      aria-keyshortcuts={shortcut}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon size={17} strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}
