"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";

export function JobMatchActions({ openFixes }: { openFixes: () => void }) {
  const [saved, setSaved] = useState(false);
  const { t } = useT();
  return (
    <>
      <Pill variant="ink" onClick={openFixes}>
        {t("appWorkspacePanel.match.tailor")}
      </Pill>
      <Pill onClick={() => setSaved(true)}>
        {saved
          ? t("appWorkspacePanel.match.saved")
          : t("appWorkspacePanel.match.save")}
      </Pill>
    </>
  );
}
