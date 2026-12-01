import type { LucideIcon } from "lucide-react";
import tb from "./toolbar.module.css";

export function ColorControl({
  label,
  icon: Icon,
  value,
  fallback,
  disabled,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  value: string;
  fallback: string;
  disabled: boolean;
  onChange: (color: string) => void;
}) {
  const color = /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  return (
    <label className={`${tb.tool} ${tb.color}`} title={label}>
      <Icon size={17} strokeWidth={2.4} aria-hidden="true" />
      <i className={tb.swatch} style={{ background: color }} />
      <input
        type="color"
        aria-label={label}
        value={color}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
