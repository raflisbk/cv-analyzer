"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { needsNumber } from "@/lib/app-workspace/fixes";
import styles from "./ask-pathy-body.module.css";

export function AskPathyResult({
  text,
  rewrite,
  accept,
  retry,
  cancel,
}: {
  text: string;
  rewrite: string;
  accept: (provided: string) => void;
  retry: () => void;
  cancel: () => void;
}) {
  const { t } = useT();
  const [provided, setProvided] = useState("");
  const asksNumber = needsNumber(rewrite);
  return (
    <>
      <p className={styles.say}>{t("appWorkspace.inline.result")}</p>
      <div className={styles.compare}>
        <p aria-label={t("appWorkspace.inline.before")}>{text.slice(0, 140)}</p>
        <p aria-label={t("appWorkspace.inline.after")}>{rewrite}</p>
      </div>
      {asksNumber && (
        <>
          <label className={styles.label} htmlFor="ask-pathy-number">
            {t("appWorkspace.inline.enterNumber")}
          </label>
          <input
            id="ask-pathy-number"
            className={styles.input}
            data-autofocus=""
            inputMode="decimal"
            placeholder={t("appWorkspace.inline.numberPlaceholder")}
            value={provided}
            onChange={(event) => setProvided(event.target.value)}
          />
        </>
      )}
      <div className={styles.row}>
        <Pill variant="ink" size="sm" onClick={() => accept(provided)}>
          {t("appWorkspace.inline.accept")}
        </Pill>
        <Pill size="sm" onClick={retry}>
          {t("appWorkspace.inline.another")}
        </Pill>
        <Pill size="sm" onClick={cancel}>
          {t("appWorkspace.inline.cancel")}
        </Pill>
      </div>
    </>
  );
}
