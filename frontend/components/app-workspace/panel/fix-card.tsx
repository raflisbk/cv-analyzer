"use client";

import { ChevronDown } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { Tag } from "@/components/app-ui/tag";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { FixCardBody } from "./fix-card-body";
import styles from "../sidebar/fix.module.css";

interface Props {
  fix: WorkspaceFix;
  index: number;
  open: boolean;
  onToggle: () => void;
  onApply: (
    text: string,
    anchor: HTMLElement,
    answers: Record<string, string>,
  ) => boolean;
  onShow?: (id: string, section: string) => void;
}

export function FixCard({
  fix,
  index,
  open,
  onToggle,
  onApply,
  onShow = () => {},
}: Props) {
  const { t } = useT();
  const bodyId = `fix-more-${fix.id}`;
  return (
    <article className={styles.fix} data-open={open} data-fix-card={fix.id}>
      <button
        type="button"
        className={styles.head}
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
      >
        <span className={styles.num} aria-hidden="true">
          {index + 1}
        </span>
        <span>
          <b className={styles.title}>{fix.explanation}</b>
          <small className={styles.tags}>
            <Tag variant="points">
              {t("appWorkspacePanel.sidebar.fixes.points", {
                points: fix.points,
              })}
            </Tag>
            <Tag variant="white">
              {t(`appWorkspacePanel.fixes.labels.${fix.label}`)}
            </Tag>
          </small>
        </span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <FixCardBody id={bodyId} fix={fix} onApply={onApply} onShow={onShow} />
      )}
    </article>
  );
}
