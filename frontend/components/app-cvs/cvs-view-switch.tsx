"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { CvsView } from "@/lib/app-cvs/view-storage";
import CvsIcon from "./cvs-icon";
import styles from "./cvs-toolbar.module.css";

const OPTIONS = [
  ["grid", "app.cvs.viewCards"],
  ["list", "app.cvs.viewRows"],
] as const;

export default function CvsViewSwitch({
  view,
  onView,
}: {
  view: CvsView;
  onView: (value: CvsView) => void;
}) {
  const { t } = useT();
  return (
    <div
      className={styles.viewSwitch}
      role="group"
      aria-label={t("app.cvs.viewLabel")}
    >
      {OPTIONS.map(([value, key]) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          aria-label={t(key)}
          title={t(key)}
          onClick={() => onView(value)}
        >
          <CvsIcon name={value} />
        </button>
      ))}
    </div>
  );
}
