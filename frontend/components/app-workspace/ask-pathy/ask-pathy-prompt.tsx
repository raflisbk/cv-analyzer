"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { CHIPS, instructionFor, type ChipKey } from "./instructions";
import styles from "./ask-pathy-body.module.css";

export function AskPathyPrompt({
  text,
  request,
  onLater,
}: {
  text: string;
  request: (instruction: string) => void;
  onLater: () => void;
}) {
  const { t } = useT();
  const [typed, setTyped] = useState("");
  const [chip, setChip] = useState<ChipKey | null>(null);
  const chipLabel = chip ? t(`appWorkspace.inline.${chip}`) : "";
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        const instruction = instructionFor(typed, chip, chipLabel);
        if (instruction) {
          request(instruction);
        }
      }}
    >
      <p className={styles.say}>{t("appWorkspace.inline.ask")}</p>
      <p className={styles.selected}>&ldquo;{text.slice(0, 120)}&rdquo;</p>
      <div className={styles.chips}>
        {CHIPS.map(({ key }) => (
          <button
            key={key}
            type="button"
            className={styles.chip}
            onClick={() => {
              setChip(key);
              setTyped(t(`appWorkspace.inline.${key}`));
            }}
          >
            {t(`appWorkspace.inline.${key}`)}
          </button>
        ))}
      </div>
      <input
        className={styles.input}
        data-autofocus=""
        aria-label={t("appWorkspace.inline.prompt")}
        placeholder={t("appWorkspace.inline.placeholder")}
        maxLength={1000}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
      />
      <div className={styles.row}>
        <Pill type="submit" variant="ink" size="sm">
          {t("appWorkspace.inline.send")}
        </Pill>
        <Pill size="sm" onClick={onLater}>
          {t("appWorkspace.inline.later")}
        </Pill>
      </div>
    </form>
  );
}
