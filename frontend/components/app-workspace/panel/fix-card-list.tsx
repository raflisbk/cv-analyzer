"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { FixCard } from "./fix-card";
import pane from "../sidebar/pane.module.css";

export function FixCardList({
  fixes,
  onApply,
  onShow,
}: {
  fixes: WorkspaceFix[];
  onApply: (
    fix: WorkspaceFix,
    text: string,
    anchor: HTMLElement,
    answers: Record<string, string>,
  ) => boolean;
  onShow?: (id: string, section: string) => void;
}) {
  const { t } = useT();
  const [openId, setOpenId] = useState<string | null>(null);
  if (!fixes.length) {
    return <p className={pane.box}>{t("appWorkspacePanel.fixes.done")}</p>;
  }
  return (
    <>
      {fixes.map((fix, index) => (
        <FixCard
          key={fix.id}
          fix={fix}
          index={index}
          open={openId === fix.id}
          onToggle={() => setOpenId(openId === fix.id ? null : fix.id)}
          onShow={onShow}
          onApply={(text, anchor, answers) =>
            onApply(fix, text, anchor, answers)
          }
        />
      ))}
    </>
  );
}
